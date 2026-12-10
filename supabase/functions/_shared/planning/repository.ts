import { z } from 'zod';

import type {
  FinalPlan,
  LoggedSet,
  PlanJobReason,
  PlanJobStage,
  StoredCondition,
} from '@hayde/domain';

import type { AiAttempt } from './aiDesigner.ts';
import type { SupabaseClient } from '@supabase/supabase-js';

const profileSchema = z.object({
  experience_level: z.string().nullable(),
  parq_answers: z.unknown(),
});

const conditionSchema = z.object({
  body_region: z.string(),
  severity: z.number(),
  is_active: z.boolean(),
  notes: z.string().nullable(),
});

const goalSchema = z.object({
  primary_goal: z.string(),
  days_per_week: z.number(),
  minutes_per_session: z.number(),
  equipment: z.array(z.string()),
  preferred_activities: z.array(z.string()),
});

export type StoredGoal = z.output<typeof goalSchema>;
export type StoredProfile = z.output<typeof profileSchema>;

const fail = (operation: string, error: { message: string } | null): never => {
  throw new Error(`${operation} failed: ${error?.message ?? 'no data'}`);
};

const painSetSchema = z.object({
  exercise_id: z.string().nullable(),
  swapped_from_id: z.string().nullable(),
  pain_flag: z.boolean(),
});

/**
 * Typed data access for plan generation. `generate-plan` passes the caller's RLS-scoped client;
 * the `adapt-plans` cron passes the service-role client for block renewals. Every query is
 * therefore scoped to `userId` explicitly, and RLS adds the same filter on top for users.
 */
export const createPlanRepository = (client: SupabaseClient, userId: string) => ({
  getProfile: async (): Promise<StoredProfile> => {
    const { data, error } = await client
      .from('profiles')
      .select('experience_level, parq_answers')
      .eq('id', userId)
      .single();
    return error ? fail('getProfile', error) : profileSchema.parse(data);
  },

  getActiveConditions: async (): Promise<(StoredCondition & { notes: string | null })[]> => {
    const { data, error } = await client
      .from('health_conditions')
      .select('body_region, severity, is_active, notes')
      .eq('user_id', userId)
      .eq('is_active', true);
    return error ? fail('getActiveConditions', error) : z.array(conditionSchema).parse(data);
  },

  getActiveGoal: async (): Promise<StoredGoal | null> => {
    const { data, error } = await client
      .from('goals')
      .select('primary_goal, days_per_week, minutes_per_session, equipment, preferred_activities')
      .eq('user_id', userId)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) return fail('getActiveGoal', error);
    return data === null ? null : goalSchema.parse(data);
  },

  getTier: async (): Promise<string> => {
    const { data, error } = await client.rpc('tier_of', { p_user: userId });
    return error ? fail('getTier', error) : z.string().parse(data);
  },

  countPlans: async (): Promise<number> => {
    const { count, error } = await client
      .from('plans')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId);
    return error ? fail('countPlans', error) : (count ?? 0);
  },

  countJobsSince: async (since: Date): Promise<number> => {
    const { count, error } = await client
      .from('plan_jobs')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('created_at', since.toISOString());
    return error ? fail('countJobsSince', error) : (count ?? 0);
  },

  /** A job still in progress, started after `since`, so a double tap does not start two. */
  findRunningJob: async (since: Date): Promise<string | null> => {
    const { data, error } = await client
      .from('plan_jobs')
      .select('id')
      .eq('user_id', userId)
      .in('status', ['queued', 'running'])
      .gte('created_at', since.toISOString())
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) return fail('findRunningJob', error);
    return data === null ? null : z.object({ id: z.string() }).parse(data).id;
  },

  /** Sets with a pain report since `since`; their movement patterns stay out of the next plan. */
  getPainfulSets: async (
    since: Date,
  ): Promise<Pick<LoggedSet, 'exercise_id' | 'swapped_from_id' | 'pain_flag'>[]> => {
    const { data, error } = await client
      .from('set_logs')
      .select('exercise_id, swapped_from_id, pain_flag')
      .eq('user_id', userId)
      .gte('created_at', since.toISOString())
      .or('pain_flag.eq.true,swapped_from_id.not.is.null')
      .limit(500);
    return error ? fail('getPainfulSets', error) : z.array(painSetSchema).parse(data);
  },

  createJob: async (reason: PlanJobReason): Promise<string> => {
    const { data, error } = await client
      .from('plan_jobs')
      .insert({ user_id: userId, reason })
      .select('id')
      .single();
    return error ? fail('createJob', error) : z.object({ id: z.string() }).parse(data).id;
  },

  setStage: async (jobId: string, stage: PlanJobStage): Promise<void> => {
    const { error } = await client
      .from('plan_jobs')
      .update({ status: 'running', stage })
      .eq('id', jobId);
    if (error) fail('setStage', error);
  },

  failJob: async (jobId: string, code: string): Promise<void> => {
    const { error } = await client
      .from('plan_jobs')
      .update({ status: 'failed', error: code })
      .eq('id', jobId);
    if (error) fail('failJob', error);
  },

  countAiRequestsSince: async (since: Date): Promise<number> => {
    const { count, error } = await client
      .from('ai_requests')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('purpose', 'generate_plan')
      .gte('created_at', since.toISOString());
    return error ? fail('countAiRequestsSince', error) : (count ?? 0);
  },

  logAiRequest: async (attempt: AiAttempt, isRetry: boolean): Promise<void> => {
    const { error } = await client.from('ai_requests').insert({
      user_id: userId,
      purpose: isRetry ? 'generate_plan_retry' : 'generate_plan',
      model: attempt.model.slice(0, 80),
      outcome: attempt.outcome,
      input_tokens: attempt.inputTokens,
      output_tokens: attempt.outputTokens,
      cache_read_tokens: attempt.cacheReadTokens,
      latency_ms: attempt.latencyMs,
    });
    if (error) fail('logAiRequest', error);
  },

  savePlan: async (jobId: string, plan: FinalPlan): Promise<string> => {
    const { data, error } = await client.rpc('save_plan_for', {
      p_user: userId,
      p_job: jobId,
      p_plan: plan,
    });
    return error ? fail('savePlan', error) : z.string().parse(data);
  },
});

export type PlanRepository = ReturnType<typeof createPlanRepository>;
