import { z } from 'zod';

import { ACTIVITIES, editableItemSchema } from '@hayde/domain';

import type { SupabaseClient } from '@supabase/supabase-js';

const fail = (operation: string, error: { message: string } | null): never => {
  throw new Error(`${operation} failed: ${error?.message ?? 'no data'}`);
};

const profileSchema = z.object({
  display_name: z.string().nullable(),
  birth_year: z.number().nullable(),
  sex: z.string().nullable(),
  height_cm: z.number().nullable(),
  weight_kg: z.number().nullable(),
  experience_level: z.string().nullable(),
  timezone: z.string(),
});

const conditionSchema = z.object({
  body_region: z.string(),
  side: z.string(),
  severity: z.number(),
  notes: z.string().nullable(),
});

const goalSchema = z.object({
  primary_goal: z.string(),
  days_per_week: z.number(),
  minutes_per_session: z.number(),
});

const planSchema = z.object({
  id: z.uuid(),
  week_index: z.number(),
  block_start: z.string(),
  rationale: z.string(),
  plan_sessions: z.array(
    z.object({
      id: z.uuid(),
      day_of_week: z.number(),
      title: z.string(),
      focus: z.enum(ACTIVITIES),
      estimated_minutes: z.number(),
      plan_items: z.array(editableItemSchema.extend({ position: z.number() })),
    }),
  ),
});

const workoutSchema = z.object({
  performed_at: z.string(),
  title: z.string(),
  activity: z.string(),
  duration_minutes: z.number().nullable(),
  rpe: z.number().nullable(),
  pain_flag: z.boolean(),
  plan_session_id: z.string().nullable(),
  set_logs: z.array(
    z.object({
      exercise_id: z.string().nullable(),
      swapped_from_id: z.string().nullable(),
      reps: z.number().nullable(),
      weight_kg: z.number().nullable(),
      pain_flag: z.boolean(),
    }),
  ),
});

const settingsSchema = z.object({
  is_enabled: z.boolean(),
  direction: z.string().nullable(),
  pace_kg_per_week: z.number().nullable(),
  kcal_override: z.number().nullable(),
  protein_override_g: z.number().nullable(),
  carbs_override_g: z.number().nullable(),
  fat_override_g: z.number().nullable(),
});

const foodDaySchema = z.object({
  logged_on: z.string(),
  kcal: z.number(),
  protein_g: z.number(),
  carbs_g: z.number(),
  fat_g: z.number(),
});

export type StoredProfile = z.output<typeof profileSchema>;
export type StoredCondition = z.output<typeof conditionSchema>;
export type StoredGoal = z.output<typeof goalSchema>;
export type StoredPlan = z.output<typeof planSchema>;
export type StoredWorkout = z.output<typeof workoutSchema>;
export type StoredNutritionSettings = z.output<typeof settingsSchema>;
export type StoredFoodLog = z.output<typeof foodDaySchema>;

/**
 * Reads everything the coach's context snapshot needs. Used with the caller's RLS-scoped client
 * (coach-chat) and with the service role (coach-checkin), so every query names the user.
 */
export const createSnapshotRepository = (client: SupabaseClient, userId: string) => ({
  getProfile: async (): Promise<StoredProfile> => {
    const { data, error } = await client
      .from('profiles')
      .select('display_name, birth_year, sex, height_cm, weight_kg, experience_level, timezone')
      .eq('id', userId)
      .single();
    return error ? fail('getProfile', error) : profileSchema.parse(data);
  },

  getConditions: async (): Promise<StoredCondition[]> => {
    const { data, error } = await client
      .from('health_conditions')
      .select('body_region, side, severity, notes')
      .eq('user_id', userId)
      .eq('is_active', true);
    return error ? fail('getConditions', error) : z.array(conditionSchema).parse(data);
  },

  getGoal: async (): Promise<StoredGoal | null> => {
    const { data, error } = await client
      .from('goals')
      .select('primary_goal, days_per_week, minutes_per_session')
      .eq('user_id', userId)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) return fail('getGoal', error);
    return data === null ? null : goalSchema.parse(data);
  },

  getActivePlan: async (): Promise<StoredPlan | null> => {
    const { data, error } = await client
      .from('plans')
      .select(
        'id, week_index, block_start, rationale, plan_sessions(id, day_of_week, title, focus, estimated_minutes, plan_items(id, position, exercise_id, section, sets, reps, duration_seconds, distance_m, rpe_target, rest_seconds, notes, swapped_from_id))',
      )
      .eq('user_id', userId)
      .eq('status', 'active')
      .maybeSingle();
    if (error) return fail('getActivePlan', error);
    return data === null ? null : planSchema.parse(data);
  },

  getWorkoutsSince: async (since: Date): Promise<StoredWorkout[]> => {
    const { data, error } = await client
      .from('workout_logs')
      .select(
        'performed_at, title, activity, duration_minutes, rpe, pain_flag, plan_session_id, set_logs(exercise_id, swapped_from_id, reps, weight_kg, pain_flag)',
      )
      .eq('user_id', userId)
      .gte('performed_at', since.toISOString())
      .order('performed_at', { ascending: false })
      .limit(80);
    return error ? fail('getWorkoutsSince', error) : z.array(workoutSchema).parse(data);
  },

  getNutritionSettings: async (): Promise<StoredNutritionSettings | null> => {
    const { data, error } = await client
      .from('nutrition_settings')
      .select(
        'is_enabled, direction, pace_kg_per_week, kcal_override, protein_override_g, carbs_override_g, fat_override_g',
      )
      .eq('user_id', userId)
      .maybeSingle();
    if (error) return fail('getNutritionSettings', error);
    return data === null ? null : settingsSchema.parse(data);
  },

  getFoodLogsSince: async (sinceDate: string): Promise<StoredFoodLog[]> => {
    const { data, error } = await client
      .from('food_logs')
      .select('logged_on, kcal, protein_g, carbs_g, fat_g')
      .eq('user_id', userId)
      .gte('logged_on', sinceDate)
      .limit(1000);
    return error ? fail('getFoodLogsSince', error) : z.array(foodDaySchema).parse(data);
  },

  getNotes: async (): Promise<string> => {
    const { data, error } = await client
      .from('coach_notes')
      .select('notes')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) return fail('getNotes', error);
    return data === null ? '' : z.object({ notes: z.string() }).parse(data).notes;
  },

  getTier: async (): Promise<string> => {
    const { data, error } = await client.rpc('tier_of', { p_user: userId });
    return error ? fail('getTier', error) : z.string().parse(data);
  },
});

export type SnapshotRepository = ReturnType<typeof createSnapshotRepository>;
