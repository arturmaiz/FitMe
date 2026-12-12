import { z } from 'zod';

import { PLAN_SECTIONS, type PlanSection } from '../schemas/plan.ts';

import type { Activity } from '../schemas/constants.ts';

const exerciseId = z.string().regex(/^[a-z0-9_]{2,80}$/);

/**
 * The plan changes the coach may propose, as tool input. Every one is checked again on the
 * server when the trainee approves it (safety allowlist and validatePlan), so a stale or wrong
 * proposal can never reach the plan.
 */
export const planChangeSchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('swap_exercise'), item_id: z.uuid(), to_exercise_id: exerciseId }),
  z.object({
    kind: z.literal('adjust_item'),
    item_id: z.uuid(),
    sets: z.number().int().min(1).max(10).nullable().optional(),
    reps: z.number().int().min(1).max(50).nullable().optional(),
    duration_seconds: z.number().int().min(10).max(5400).nullable().optional(),
    distance_m: z.number().int().min(100).max(42195).nullable().optional(),
    rpe_target: z.number().int().min(1).max(10).nullable().optional(),
  }),
  z.object({
    kind: z.literal('move_session'),
    session_id: z.uuid(),
    to_day: z.number().int().min(1).max(7),
  }),
  z.object({ kind: z.literal('add_deload') }),
  z.object({ kind: z.literal('rebuild_block') }),
]);
export type PlanChange = z.output<typeof planChangeSchema>;
export type PlanChangeKind = PlanChange['kind'];
export const PLAN_CHANGE_KINDS = [
  'swap_exercise',
  'adjust_item',
  'move_session',
  'add_deload',
  'rebuild_block',
] as const satisfies readonly PlanChangeKind[];

/** A stored plan item with its id, as proposals edit it. */
export interface EditableItem {
  id: string;
  exercise_id: string;
  section: PlanSection;
  sets: number;
  reps: number | null;
  duration_seconds: number | null;
  distance_m: number | null;
  rpe_target: number;
  rest_seconds: number;
  notes: string | null;
  swapped_from_id: string | null;
}

export interface EditableSession {
  id: string;
  day_of_week: number;
  title: string;
  focus: Activity;
  items: EditableItem[];
}

export interface EditablePlan {
  rationale: string;
  sessions: EditableSession[];
}

export const editableItemSchema = z.object({
  id: z.uuid(),
  exercise_id: exerciseId,
  section: z.enum(PLAN_SECTIONS),
  sets: z.number().int(),
  reps: z.number().int().nullable(),
  duration_seconds: z.number().int().nullable(),
  distance_m: z.number().int().nullable(),
  rpe_target: z.number().int(),
  rest_seconds: z.number().int(),
  notes: z.string().nullable(),
  swapped_from_id: z.string().nullable(),
});
