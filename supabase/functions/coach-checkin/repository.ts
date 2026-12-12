import { z } from 'zod';

import type { SupabaseClient } from '@supabase/supabase-js';

const dueCheckinSchema = z.object({
  adaptation_id: z.uuid(),
  user_id: z.uuid(),
  plan_id: z.uuid(),
  week_index: z.number().int(),
  kind: z.enum(['progress', 'deload']),
  progressed: z.number().int(),
  eased: z.number().int(),
  week_from: z.string(),
  week_to: z.string(),
});
export type DueCheckin = z.output<typeof dueCheckinSchema>;

const candidateSchema = z.object({
  user_id: z.uuid(),
  plan_id: z.uuid(),
  block_start: z.string(),
  timezone: z.string(),
  local_date: z.string(),
});
export type OutreachCandidate = z.output<typeof candidateSchema>;

const fail = (operation: string, error: { message: string } | null): never => {
  throw new Error(`${operation} failed: ${error?.message ?? 'no data'}`);
};

/** The cron's work lists; both RPCs are service-role only. */
export const createCheckinRepository = (client: SupabaseClient) => ({
  listDueCheckins: async (limit: number): Promise<DueCheckin[]> => {
    const { data, error } = await client.rpc('due_coach_checkins', { p_limit: limit });
    return error ? fail('listDueCheckins', error) : z.array(dueCheckinSchema).parse(data);
  },

  listOutreachCandidates: async (limit: number): Promise<OutreachCandidate[]> => {
    const { data, error } = await client.rpc('coach_outreach_candidates', { p_limit: limit });
    return error ? fail('listOutreachCandidates', error) : z.array(candidateSchema).parse(data);
  },
});

export type CheckinRepository = ReturnType<typeof createCheckinRepository>;
