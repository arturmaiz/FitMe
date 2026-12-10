import { z } from 'zod';

import type { FinalPlan, PlanJobStage, StoredCondition } from '@hayde/domain';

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

/** Typed data access for generate-plan. Every query runs as the user, under RLS. */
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
      .eq('is_active', true);
    return error ? fail('getActiveConditions', error) : z.array(conditionSchema).parse(data);
  },

  getActiveGoal: async (): Promise<StoredGoal | null> => {
    const { data, error } = await client
      .from('goals')
      .select('primary_goal, days_per_week, minutes_per_session, equipment, preferred_activities')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) return fail('getActiveGoal', error);
    return data === null ? null : goalSchema.parse(data);
  },

  getTier: async (): Promise<string> => {
    const { data, error } = await client.rpc('current_tier');
    return error ? fail('getTier', error) : z.string().parse(data);
  },

  countPlans: async (): Promise<number> => {
    const { count, error } = await client
      .from('plans')
      .select('id', { count: 'exact', head: true });
    return error ? fail('countPlans', error) : (count ?? 0);
  },

  countJobsSince: async (since: Date): Promise<number> => {
    const { count, error } = await client
      .from('plan_jobs')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', since.toISOString());
    return error ? fail('countJobsSince', error) : (count ?? 0);
  },

  /** A job still in progress, started after `since`, so a double tap does not start two. */
  findRunningJob: async (since: Date): Promise<string | null> => {
    const { data, error } = await client
      .from('plan_jobs')
      .select('id')
      .in('status', ['queued', 'running'])
      .gte('created_at', since.toISOString())
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) return fail('findRunningJob', error);
    return data === null ? null : z.object({ id: z.string() }).parse(data).id;
  },

  createJob: async (reason: string): Promise<string> => {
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
    const { data, error } = await client.rpc('save_generated_plan', { job_id: jobId, plan });
    return error ? fail('savePlan', error) : z.string().parse(data);
  },
});

export type PlanRepository = ReturnType<typeof createPlanRepository>;
