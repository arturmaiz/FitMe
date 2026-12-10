import type { AdaptableItem, ItemPrescription } from './types.ts';

/** Every block's last week is a deload: about 40% less volume and an easier effort. */
export const DELOAD_WEEK = 4;
const DELOAD_VOLUME = 0.6;
const DELOAD_DURATION = 0.7;
const DELOAD_RPE_DROP = 2;

const roundTo = (value: number, step: number): number => Math.round(value / step) * step;

export const deloadItem = (item: AdaptableItem): ItemPrescription => ({
  sets: Math.max(Math.round(item.sets * DELOAD_VOLUME), 1),
  reps: item.reps,
  duration_seconds:
    item.duration_seconds === null
      ? null
      : Math.max(roundTo(item.duration_seconds * DELOAD_DURATION, 5), 10),
  distance_m:
    item.distance_m === null
      ? null
      : Math.max(roundTo(item.distance_m * DELOAD_DURATION, 100), 100),
  rpe_target: Math.max(item.rpe_target - DELOAD_RPE_DROP, 1),
});
