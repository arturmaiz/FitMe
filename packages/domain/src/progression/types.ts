import type { PlanSection } from '../schemas/plan.ts';

/** What a weekly adaptation did to an item. Stored on `plan_items.change`; null means unchanged. */
export const ITEM_CHANGES = ['progressed', 'added_load', 'eased', 'deload'] as const;
export type ItemChange = (typeof ITEM_CHANGES)[number];

export const isItemChange = (value: unknown): value is ItemChange =>
  typeof value === 'string' && (ITEM_CHANGES as readonly string[]).includes(value);

/** A stored plan item, as the weekly adaptation reads it. */
export interface AdaptableItem {
  id: string;
  exercise_id: string;
  section: PlanSection;
  sets: number;
  reps: number | null;
  duration_seconds: number | null;
  distance_m: number | null;
  rpe_target: number;
}

/** One logged set from a workout that followed the item's planned session. */
export interface LoggedSet {
  exercise_id: string | null;
  swapped_from_id: string | null;
  reps: number | null;
  duration_seconds: number | null;
  rpe: number | null;
  pain_flag: boolean;
}

/** The week's workouts that followed one planned session. */
export interface SessionWeekLog {
  /** True when at least one workout followed the session this week. */
  isTrained: boolean;
  /** The highest whole-workout RPE logged, used when sets carry none. */
  workoutRpe: number | null;
  sets: readonly LoggedSet[];
}

/** The prescription fields an adaptation may change. */
export type ItemPrescription = Pick<
  AdaptableItem,
  'sets' | 'reps' | 'duration_seconds' | 'distance_m' | 'rpe_target'
>;

export interface ItemAdaptation extends ItemPrescription {
  id: string;
  change: ItemChange | null;
}

export interface AdaptationSummary {
  progressed: number;
  held: number;
  eased: number;
  deload: number;
}
