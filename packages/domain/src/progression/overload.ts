import { getExercise } from '../catalog/catalog.ts';

import type { Exercise } from '../catalog/types.ts';
import type { AdaptableItem, ItemChange, ItemPrescription, SessionWeekLog } from './types.ts';

/** Above this RPE a hit target is held rather than progressed. */
export const PROGRESS_MAX_RPE = 8;
/** At or above this RPE a missed target is eased off. */
const EASE_MIN_RPE = 9;

/** Rep ceilings for double progression: past it the user goes heavier and reps reset. */
const REP_CEILING = 15;
const CONSERVATIVE_REP_CEILING = 12;
const REP_RESET = 4;
const SET_CEILING = 5;
const CONSERVATIVE_SET_CEILING = 3;
/** Static holds stop growing here; longer holds are better progressed by a harder variant. */
const HOLD_CEILING_SECONDS = 120;
const RUN_CEILING_SECONDS = 5400;
const DISTANCE_CEILING_M = 42_195;
/** The classic 10% rule: weekly running volume grows by at most a tenth. */
const WEEKLY_GROWTH = 1.1;
const EASE_FACTOR = 0.85;

const LOADABLE = new Set(['dumbbells', 'barbell', 'kettlebell', 'machines']);

const roundTo = (value: number, step: number): number => Math.round(value / step) * step;

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

export type WeekVerdict = 'progress' | 'hold' | 'ease';

/**
 * How last week went for one item: progress when every set hit its target at RPE ≤ 8, ease off
 * after pain (or a hard miss), hold otherwise. An untrained session is held.
 */
export const judgeWeek = (item: AdaptableItem, log: SessionWeekLog | undefined): WeekVerdict => {
  if (!log?.isTrained) return 'hold';
  const hurt = log.sets.some(
    (set) =>
      set.swapped_from_id === item.exercise_id ||
      (set.pain_flag && set.exercise_id === item.exercise_id),
  );
  if (hurt) return 'ease';

  const done = log.sets.filter((set) => set.exercise_id === item.exercise_id);
  const isHit =
    done.length >= item.sets &&
    done.every(
      (set) =>
        (item.reps === null || set.reps === null || set.reps >= item.reps) &&
        (item.duration_seconds === null ||
          set.duration_seconds === null ||
          set.duration_seconds >= item.duration_seconds),
    );
  const setRpes = done.flatMap((set) => (set.rpe === null ? [] : [set.rpe]));
  const rpe = setRpes.length > 0 ? Math.max(...setRpes) : log.workoutRpe;

  if (isHit) return rpe === null || rpe <= PROGRESS_MAX_RPE ? 'progress' : 'hold';
  return rpe !== null && rpe >= EASE_MIN_RPE ? 'ease' : 'hold';
};

const isLoadable = (exercise: Exercise | undefined): boolean =>
  exercise?.equipment.some((item) => LOADABLE.has(item)) ?? false;

/** One step of progressive overload. Returns null when the item is already at its ceiling. */
export const progressItem = (
  item: AdaptableItem,
  isConservative: boolean,
): { next: ItemPrescription; change: ItemChange } | null => {
  const exercise = getExercise(item.exercise_id);
  const base: ItemPrescription = {
    sets: item.sets,
    reps: item.reps,
    duration_seconds: item.duration_seconds,
    distance_m: item.distance_m,
    rpe_target: item.rpe_target,
  };

  if (item.reps !== null) {
    const ceiling = isConservative ? CONSERVATIVE_REP_CEILING : REP_CEILING;
    if (item.reps < ceiling) {
      return { next: { ...base, reps: item.reps + 1 }, change: 'progressed' };
    }
    if (isLoadable(exercise) && !isConservative) {
      // Double progression: top of the range reached, so go heavier and rebuild the reps.
      return { next: { ...base, reps: ceiling - REP_RESET }, change: 'added_load' };
    }
    const setCeiling = isConservative ? CONSERVATIVE_SET_CEILING : SET_CEILING;
    return item.sets < setCeiling
      ? { next: { ...base, sets: item.sets + 1 }, change: 'progressed' }
      : null;
  }

  if (item.duration_seconds !== null) {
    const ceiling = exercise?.activity === 'running' ? RUN_CEILING_SECONDS : HOLD_CEILING_SECONDS;
    const grown =
      item.duration_seconds < 60
        ? item.duration_seconds + 5
        : roundTo(item.duration_seconds * WEEKLY_GROWTH, 5);
    const next = Math.min(grown, ceiling);
    return next > item.duration_seconds
      ? { next: { ...base, duration_seconds: next }, change: 'progressed' }
      : null;
  }

  if (item.distance_m !== null) {
    const next = Math.min(roundTo(item.distance_m * WEEKLY_GROWTH, 100), DISTANCE_CEILING_M);
    return next > item.distance_m
      ? { next: { ...base, distance_m: next }, change: 'progressed' }
      : null;
  }
  return null;
};

/** Backs off after pain or a hard miss: one set fewer (or 15% less time or distance), RPE −1. */
export const easeItem = (item: AdaptableItem): ItemPrescription => {
  const isVolumeByCount = item.reps !== null;
  return {
    sets: isVolumeByCount ? Math.max(item.sets - 1, 1) : item.sets,
    reps: item.reps,
    duration_seconds:
      item.duration_seconds === null
        ? null
        : clamp(roundTo(item.duration_seconds * EASE_FACTOR, 5), 10, 5400),
    distance_m:
      item.distance_m === null
        ? null
        : clamp(roundTo(item.distance_m * EASE_FACTOR, 100), 100, DISTANCE_CEILING_M),
    rpe_target: Math.max(item.rpe_target - 1, 1),
  };
};
