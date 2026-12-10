import { z } from 'zod';

import { ACTIVITIES, PLAN_SECTIONS } from '@hayde/domain';

/**
 * A guided workout in progress. It lives in localStorage, so a reload or a closed tab resumes it;
 * the schema guards against stale or hand-edited storage.
 */
const nullableCount = z.number().int().min(0).nullable();

export const activeSetSchema = z.object({
  reps: nullableCount,
  weight_kg: z.number().min(0).max(1000).nullable(),
  duration_seconds: nullableCount,
  rpe: z.number().int().min(1).max(10).nullable(),
  isDone: z.boolean(),
});

export const activeItemSchema = z.object({
  planItemId: z.string(),
  exerciseId: z.string(),
  /** The planned exercise, when the user swapped this one in mid-session. */
  swappedFromId: z.string().nullable(),
  section: z.enum(PLAN_SECTIONS),
  target: z.object({
    reps: z.number().nullable(),
    duration_seconds: z.number().nullable(),
    distance_m: z.number().nullable(),
    rpe_target: z.number(),
    rest_seconds: z.number(),
  }),
  sets: z.array(activeSetSchema).min(1),
  hasPain: z.boolean(),
});

export const activeWorkoutSchema = z.object({
  version: z.literal(1),
  /** Client-generated; also the workout log's id, so a re-sent save is harmless. */
  id: z.uuid(),
  userId: z.string(),
  planSessionId: z.string(),
  title: z.string(),
  activity: z.enum(ACTIVITIES),
  startedAt: z.iso.datetime({ offset: true }),
  current: z.number().int().min(0),
  /** Epoch ms when the running rest ends, with its full length for the ring; null when not resting. */
  rest: z.object({ endsAt: z.number(), seconds: z.number() }).nullable(),
  items: z.array(activeItemSchema).min(1),
});

export type ActiveSet = z.infer<typeof activeSetSchema>;
export type ActiveItem = z.infer<typeof activeItemSchema>;
export type ActiveWorkout = z.infer<typeof activeWorkoutSchema>;

/** What the user adds when they finish. */
export interface FinishDetails {
  rpe: number | null;
  mood: number | null;
  notes: string;
}
