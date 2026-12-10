import { z } from 'zod';

import { PLAN_SECTIONS } from '@hayde/domain';
import type {
  AdaptableItem,
  AdaptationSummary,
  ItemAdaptation,
  SessionWeekLog,
} from '@hayde/domain';

import type { SupabaseClient } from '@supabase/supabase-js';

const duePlanSchema = z.object({
  plan_id: z.uuid(),
  user_id: z.uuid(),
  week_index: z.number().int(),
  is_conservative: z.boolean(),
  block_start: z.string(),
  adapt_failures: z.number().int(),
  week_from: z.string(),
  week_to: z.string(),
});
export type DuePlan = z.output<typeof duePlanSchema>;

const itemSchema = z.object({
  id: z.uuid(),
  session_id: z.uuid(),
  exercise_id: z.string(),
  section: z.enum(PLAN_SECTIONS),
  sets: z.number().int(),
  reps: z.number().int().nullable(),
  duration_seconds: z.number().int().nullable(),
  distance_m: z.number().int().nullable(),
  rpe_target: z.number().int(),
});

const workoutSchema = z.object({
  plan_session_id: z.uuid(),
  rpe: z.number().int().nullable(),
  set_logs: z.array(
    z.object({
      exercise_id: z.string().nullable(),
      swapped_from_id: z.string().nullable(),
      reps: z.number().int().nullable(),
      duration_seconds: z.number().int().nullable(),
      rpe: z.number().int().nullable(),
      pain_flag: z.boolean(),
    }),
  ),
});

const fail = (operation: string, error: { message: string } | null): never => {
  throw new Error(`${operation} failed: ${error?.message ?? 'no data'}`);
};

/**
 * Data access for the adapt-plans cron. It runs with the service-role client, so every query
 * names the plan or user it is about; the write paths are SQL functions only the service role
 * may call.
 */
export const createAdaptRepository = (client: SupabaseClient) => ({
  listDuePlans: async (limit: number): Promise<DuePlan[]> => {
    const { data, error } = await client.rpc('due_plan_adaptations', { p_limit: limit });
    return error ? fail('listDuePlans', error) : z.array(duePlanSchema).parse(data);
  },

  getPlanItems: async (
    planId: string,
    userId: string,
  ): Promise<(AdaptableItem & { session_id: string })[]> => {
    const sessions = await client
      .from('plan_sessions')
      .select('id')
      .eq('plan_id', planId)
      .eq('user_id', userId);
    if (sessions.error) return fail('getPlanSessions', sessions.error);
    const ids = z
      .array(z.object({ id: z.uuid() }))
      .parse(sessions.data)
      .map((row) => row.id);
    if (ids.length === 0) return [];
    const { data, error } = await client
      .from('plan_items')
      .select(
        'id, session_id, exercise_id, section, sets, reps, duration_seconds, distance_m, rpe_target',
      )
      .eq('user_id', userId)
      .in('session_id', ids);
    return error ? fail('getPlanItems', error) : z.array(itemSchema).parse(data);
  },

  /** The week's guided workouts, grouped by the plan session they followed. */
  getWeekLogs: async (
    userId: string,
    from: string,
    to: string,
  ): Promise<Map<string, SessionWeekLog>> => {
    const { data, error } = await client
      .from('workout_logs')
      .select(
        'plan_session_id, rpe, set_logs(exercise_id, swapped_from_id, reps, duration_seconds, rpe, pain_flag)',
      )
      .eq('user_id', userId)
      .not('plan_session_id', 'is', null)
      .gte('performed_at', from)
      .lt('performed_at', to)
      .limit(100);
    if (error) return fail('getWeekLogs', error);
    const logs = new Map<string, SessionWeekLog>();
    for (const workout of z.array(workoutSchema).parse(data)) {
      const previous = logs.get(workout.plan_session_id);
      const rpes = [previous?.workoutRpe ?? null, workout.rpe].flatMap((rpe) =>
        rpe === null ? [] : [rpe],
      );
      logs.set(workout.plan_session_id, {
        isTrained: true,
        workoutRpe: rpes.length > 0 ? Math.max(...rpes) : null,
        sets: [...(previous?.sets ?? []), ...workout.set_logs],
      });
    }
    return logs;
  },

  hasWorkoutSince: async (userId: string, since: string): Promise<boolean> => {
    const { count, error } = await client
      .from('workout_logs')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('performed_at', since);
    return error ? fail('hasWorkoutSince', error) : (count ?? 0) > 0;
  },

  getTier: async (userId: string): Promise<string> => {
    const { data, error } = await client.rpc('tier_of', { p_user: userId });
    return error ? fail('getTier', error) : z.string().parse(data);
  },

  /** False when the plan already moved on (a repeated or concurrent run). */
  applyWeek: async (
    planId: string,
    fromWeek: number,
    kind: 'progress' | 'deload',
    items: readonly ItemAdaptation[],
    summary: AdaptationSummary,
  ): Promise<boolean> => {
    const { data, error } = await client.rpc('apply_plan_week', {
      p_plan: planId,
      p_from_week: fromWeek,
      p_kind: kind,
      p_items: items,
      p_summary: summary,
    });
    return error ? fail('applyWeek', error) : z.boolean().parse(data);
  },

  recordFailure: async (planId: string): Promise<void> => {
    const { error } = await client.rpc('record_plan_adapt_failure', { p_plan: planId });
    if (error) fail('recordFailure', error);
  },
});

export type AdaptRepository = ReturnType<typeof createAdaptRepository>;
