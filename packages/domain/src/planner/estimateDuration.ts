import type { PlanItemDraft } from '../schemas/plan.ts';

/** Seconds per rep, an easy pace in metres per second, and the changeover between exercises. */
const SECONDS_PER_REP = 4;
const METRES_PER_SECOND = 2.5;
const TRANSITION_SECONDS = 20;

type Timed = Pick<
  PlanItemDraft,
  'sets' | 'reps' | 'duration_seconds' | 'distance_m' | 'rest_seconds'
>;

/** Working time of one set. */
const setSeconds = (item: Timed): number => {
  if (item.duration_seconds !== null) return item.duration_seconds;
  if (item.distance_m !== null) return item.distance_m / METRES_PER_SECOND;
  return (item.reps ?? 0) * SECONDS_PER_REP;
};

/** Seconds an item takes, rests between sets included. */
export const estimateItemSeconds = (item: Timed): number =>
  item.sets * setSeconds(item) +
  Math.max(item.sets - 1, 0) * item.rest_seconds +
  TRANSITION_SECONDS;

/** Whole minutes a session takes, rounded up. */
export const estimateSessionMinutes = (items: readonly Timed[]): number =>
  Math.max(1, Math.ceil(items.reduce((total, item) => total + estimateItemSeconds(item), 0) / 60));
