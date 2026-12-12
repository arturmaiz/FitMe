import { z } from 'zod';

import {
  COACH_FREE_MESSAGES_PER_WEEK,
  COACH_MESSAGES_PER_DAY,
  type CoachChatRequest,
  hasFeature,
  PROPOSAL_STATUSES,
  type Tier,
} from '@hayde/domain';

import { unwrap } from '@shared/api/apiError';
import { invokeEdgeFunction, streamEdgeFunction } from '@shared/api/edgeFunctions';
import { supabase } from '@shared/api/supabaseClient';

import type { CoachAllowance, CoachMessage, CoachProposal } from '../model/coach.types';

const MESSAGE_COLUMNS = 'id, thread_id, role, kind, content, trigger, created_at';
const HISTORY = 80;
const DAY_MS = 86_400_000;

/** The latest messages across threads (chat, check-ins, outreach), oldest first. */
export const fetchCoachMessages = async (): Promise<CoachMessage[]> =>
  unwrap(
    await supabase
      .from('coach_messages')
      .select(MESSAGE_COLUMNS)
      .order('created_at', { ascending: false })
      .limit(HISTORY),
  ).reverse();

const itemSnapshot = z
  .object({
    exercise_id: z.string(),
    sets: z.number(),
    reps: z.number().nullable(),
    duration_seconds: z.number().nullable(),
    distance_m: z.number().nullable(),
    rpe_target: z.number(),
  })
  .nullable();

const proposalSchema = z.object({
  id: z.string(),
  message_id: z.string(),
  kind: z.string(),
  reason: z.string(),
  status: z.enum(PROPOSAL_STATUSES),
  diff: z
    .array(
      z.object({
        session_title: z.string(),
        before_day: z.number(),
        after_day: z.number(),
        before: itemSnapshot,
        after: itemSnapshot,
      }),
    )
    .catch([]),
  result_job_id: z.string().nullable(),
  created_at: z.string(),
});

export const fetchCoachProposals = async (): Promise<CoachProposal[]> =>
  z
    .array(proposalSchema)
    .parse(
      unwrap(
        await supabase
          .from('coach_proposals')
          .select('id, message_id, kind, reason, status, diff, result_job_id, created_at')
          .order('created_at', { ascending: false })
          .limit(40),
      ),
    );

export const parseProposal = (value: unknown): CoachProposal | null => {
  const parsed = proposalSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
};

export const fetchCoachNotes = async (): Promise<string> =>
  unwrap(await supabase.from('coach_notes').select('notes').maybeSingle())?.notes ?? '';

export const clearCoachNotes = async (): Promise<void> => {
  const { data } = await supabase.auth.getSession();
  const userId = data.session?.user.id;
  if (!userId) return;
  unwrap(await supabase.from('coach_notes').delete().eq('user_id', userId));
};

/** Mirrors the coach-chat function's count, so the UI can say what's left. */
export const fetchCoachAllowance = async (tier: Tier): Promise<CoachAllowance> => {
  const isFull = hasFeature(tier, 'ai_coach');
  const since = new Date(Date.now() - (isFull ? DAY_MS : 7 * DAY_MS)).toISOString();
  const { count, error } = await supabase
    .from('ai_requests')
    .select('id', { count: 'exact', head: true })
    .eq('purpose', 'coach_chat')
    .eq('outcome', 'ok')
    .gte('created_at', since);
  if (error) throw error;
  return isFull
    ? { used: count ?? 0, limit: COACH_MESSAGES_PER_DAY, period: 'day' }
    : { used: count ?? 0, limit: COACH_FREE_MESSAGES_PER_WEEK, period: 'week' };
};

/** Sends a message and hands each streamed event to `onEvent`. */
export const streamCoachReply = (
  request: CoachChatRequest,
  onEvent: (event: unknown) => void,
  signal?: AbortSignal,
): Promise<void> => streamEdgeFunction('coach-chat', request, onEvent, signal);

const decisionResponseSchema = z.object({
  status: z.enum(PROPOSAL_STATUSES),
  job_id: z.string().optional(),
});

export const decideProposal = async (
  proposalId: string,
  decision: 'approve' | 'reject',
): Promise<z.output<typeof decisionResponseSchema>> =>
  decisionResponseSchema.parse(
    await invokeEdgeFunction('coach-proposal', { proposal_id: proposalId, decision }),
  );

/** Calls `onInsert` when a coach message arrives from elsewhere (a check-in or outreach). */
export const subscribeToCoachMessages = (userId: string, onInsert: () => void): (() => void) => {
  const channel = supabase
    .channel(`coach-${userId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'coach_messages',
        filter: `user_id=eq.${userId}`,
      },
      onInsert,
    )
    .subscribe();
  return () => {
    void supabase.removeChannel(channel);
  };
};
