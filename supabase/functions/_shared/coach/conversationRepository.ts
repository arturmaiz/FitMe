import { z } from 'zod';

import {
  COACH_NOTES_MAX,
  type CoachMessageKind,
  type CoachThreadKind,
  type OutreachTrigger,
  type PlanChange,
  type PlanChangeDiff,
} from '@hayde/domain';

import type { SupabaseClient } from '@supabase/supabase-js';

const fail = (operation: string, error: { message: string } | null): never => {
  throw new Error(`${operation} failed: ${error?.message ?? 'no data'}`);
};

const messageSchema = z.object({
  id: z.uuid(),
  thread_id: z.uuid(),
  role: z.enum(['user', 'coach']),
  kind: z.enum(['chat', 'checkin', 'outreach', 'safety']),
  content: z.string(),
  trigger: z.string().nullable(),
  trigger_key: z.string().nullable(),
  created_at: z.string(),
});
export type StoredMessage = z.output<typeof messageSchema>;

const MESSAGE_COLUMNS = 'id, thread_id, role, kind, content, trigger, trigger_key, created_at';

export type AiPurpose = 'coach_chat' | 'coach_checkin' | 'coach_outreach';

export interface AiUsage {
  model: string;
  outcome: 'ok' | 'invalid' | 'refused' | 'error';
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  latencyMs: number;
}

/**
 * Threads, messages, proposals, notes and AI usage for one trainee. Works with the RLS-scoped
 * client (coach-chat) and the service role (coach-checkin): every query names the user.
 */
export const createConversationRepository = (client: SupabaseClient, userId: string) => {
  const createThread = async (
    kind: CoachThreadKind,
    adaptationId: string | null,
  ): Promise<string> => {
    const { data, error } = await client
      .from('coach_threads')
      .insert({ user_id: userId, kind, adaptation_id: adaptationId })
      .select('id')
      .single();
    return error ? fail('createThread', error) : z.object({ id: z.uuid() }).parse(data).id;
  };

  return {
    /** The trainee's chat thread, created on first use. */
    chatThread: async (): Promise<string> => {
      const existing = await client
        .from('coach_threads')
        .select('id')
        .eq('user_id', userId)
        .eq('kind', 'chat')
        .order('created_at', { ascending: true })
        .limit(1)
        .maybeSingle();
      if (existing.error) return fail('chatThread', existing.error);
      if (existing.data) return z.object({ id: z.uuid() }).parse(existing.data).id;
      return createThread('chat', null);
    },

    createThread,

    addMessage: async (message: {
      id?: string;
      threadId: string;
      role: 'user' | 'coach';
      kind: CoachMessageKind;
      content: string;
      trigger?: OutreachTrigger;
      triggerKey?: string;
    }): Promise<StoredMessage> => {
      const { data, error } = await client
        .from('coach_messages')
        .upsert(
          {
            ...(message.id ? { id: message.id } : {}),
            thread_id: message.threadId,
            user_id: userId,
            role: message.role,
            kind: message.kind,
            content: message.content.slice(0, 8000),
            trigger: message.trigger ?? null,
            trigger_key: message.triggerKey?.slice(0, 80) ?? null,
          },
          { onConflict: 'id', ignoreDuplicates: false },
        )
        .select(MESSAGE_COLUMNS)
        .single();
      if (error) return fail('addMessage', error);
      await client
        .from('coach_threads')
        .update({ last_message_at: new Date().toISOString() })
        .eq('id', message.threadId)
        .eq('user_id', userId);
      return messageSchema.parse(data);
    },

    /** The latest messages across threads, oldest first, for the conversation history. */
    recentMessages: async (limit: number): Promise<StoredMessage[]> => {
      const { data, error } = await client
        .from('coach_messages')
        .select(MESSAGE_COLUMNS)
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(limit);
      return error ? fail('recentMessages', error) : z.array(messageSchema).parse(data).reverse();
    },

    /** Proactive messages since `since`, newest first, for the outreach cooldowns. */
    recentOutreach: async (since: Date) => {
      const { data, error } = await client
        .from('coach_messages')
        .select('trigger, trigger_key, created_at')
        .eq('user_id', userId)
        .eq('kind', 'outreach')
        .gte('created_at', since.toISOString())
        .order('created_at', { ascending: false });
      if (error) return fail('recentOutreach', error);
      return z
        .array(
          z.object({
            trigger: z.string().nullable(),
            trigger_key: z.string().nullable(),
            created_at: z.string(),
          }),
        )
        .parse(data);
    },

    addProposal: async (proposal: {
      messageId: string;
      planId: string;
      change: PlanChange;
      diff: PlanChangeDiff[];
      reason: string;
    }) => {
      const { data, error } = await client
        .from('coach_proposals')
        .insert({
          user_id: userId,
          message_id: proposal.messageId,
          plan_id: proposal.planId,
          kind: proposal.change.kind,
          change: proposal.change,
          diff: proposal.diff,
          reason: proposal.reason.slice(0, 400),
        })
        .select('*')
        .single();
      return error ? fail('addProposal', error) : (data as Record<string, unknown>);
    },

    getProposal: async (id: string) => {
      const { data, error } = await client
        .from('coach_proposals')
        .select('id, plan_id, kind, change, status')
        .eq('id', id)
        .eq('user_id', userId)
        .maybeSingle();
      if (error) return fail('getProposal', error);
      return data === null
        ? null
        : z
            .object({
              id: z.uuid(),
              plan_id: z.uuid(),
              kind: z.string(),
              change: z.unknown(),
              status: z.string(),
            })
            .parse(data);
    },

    saveNotes: async (notes: string): Promise<void> => {
      const { error } = await client
        .from('coach_notes')
        .upsert({ user_id: userId, notes: notes.trim().slice(0, COACH_NOTES_MAX) });
      if (error) fail('saveNotes', error);
    },

    countAiRequestsSince: async (purpose: AiPurpose, since: Date): Promise<number> => {
      const { count, error } = await client
        .from('ai_requests')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('purpose', purpose)
        .eq('outcome', 'ok')
        .gte('created_at', since.toISOString());
      return error ? fail('countAiRequestsSince', error) : (count ?? 0);
    },

    logAiRequest: async (purpose: AiPurpose, usage: AiUsage): Promise<void> => {
      const { error } = await client.from('ai_requests').insert({
        user_id: userId,
        purpose,
        model: usage.model.slice(0, 80),
        outcome: usage.outcome,
        input_tokens: usage.inputTokens,
        output_tokens: usage.outputTokens,
        cache_read_tokens: usage.cacheReadTokens,
        latency_ms: usage.latencyMs,
      });
      if (error) fail('logAiRequest', error);
    },
  };
};

export type ConversationRepository = ReturnType<typeof createConversationRepository>;
