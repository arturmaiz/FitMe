import { z } from 'zod';

import { ACTIVITIES } from './constants.ts';
import { optionalDecimal, optionalInt, optionalText, requiredInt, requiredText } from './fields.ts';

/** One logged set. Mirrors `public.set_logs` (minus ownership columns). */
export const setLogInputSchema = z.object({
  /** Catalog ID, when the set was logged against a catalog exercise (guided workouts). */
  exercise_id: optionalText(80).optional(),
  exercise_name: requiredText(120),
  set_number: requiredInt(1, 50),
  reps: optionalInt(0, 1000),
  weight_kg: optionalDecimal(0, 1000),
  duration_seconds: optionalInt(0, 36000),
  rpe: optionalInt(1, 10),
  /** The user reported pain on this exercise; the next plan avoids its movement pattern. */
  pain_flag: z.boolean().optional(),
  /** The planned exercise this one replaced in the session, after a "this hurts" swap. */
  swapped_from_id: optionalText(80).optional(),
});

/** A completed workout with its sets. Mirrors `public.workout_logs`. */
export const workoutLogInputSchema = z.object({
  activity: z.enum(ACTIVITIES),
  title: requiredText(120),
  performed_at: z.iso.datetime({ offset: true }),
  duration_minutes: optionalInt(1, 600),
  distance_km: optionalDecimal(0, 1000),
  rpe: optionalInt(1, 10),
  mood: optionalInt(1, 5),
  pain_flag: z.boolean(),
  notes: optionalText(1000),
  /** The planned session this workout followed, if it was a guided one. */
  plan_session_id: z.uuid().nullable().optional(),
  sets: z.array(setLogInputSchema).max(200),
});

export type SetLogInput = z.output<typeof setLogInputSchema>;
export type WorkoutLogInput = z.output<typeof workoutLogInputSchema>;
