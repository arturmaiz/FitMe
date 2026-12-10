import { CARDIO_EXERCISES } from './exercises/cardio.ts';
import { CORE_EXERCISES } from './exercises/core.ts';
import { MIND_BODY_EXERCISES } from './exercises/mindBody.ts';
import { MOBILITY_EXERCISES } from './exercises/mobility.ts';
import { STRENGTH_LOWER_EXERCISES } from './exercises/strengthLower.ts';
import { STRENGTH_UPPER_EXERCISES } from './exercises/strengthUpper.ts';

import type { Tier } from '../entitlements/tiers.ts';
import type { Equipment } from '../schemas/constants.ts';
import type { Exercise } from './types.ts';

/** Every exercise Hayde knows, in display order. */
export const EXERCISES: readonly Exercise[] = [
  ...STRENGTH_LOWER_EXERCISES,
  ...STRENGTH_UPPER_EXERCISES,
  ...CORE_EXERCISES,
  ...CARDIO_EXERCISES,
  ...MIND_BODY_EXERCISES,
  ...MOBILITY_EXERCISES,
];

const BY_ID = new Map(EXERCISES.map((exercise) => [exercise.id, exercise]));

export const getExercise = (id: string): Exercise | undefined => BY_ID.get(id);

/** Whether `available` covers everything the exercise needs. An empty list means bodyweight. */
export const hasRequiredEquipment = (
  exercise: Exercise,
  available: readonly Equipment[],
): boolean => exercise.equipment.every((item) => available.includes(item));

/** Whether a tier may use the exercise. Safety never depends on this; access does. */
export const isExerciseInTier = (exercise: Exercise, tier: Tier): boolean =>
  tier === 'premium' || !exercise.isPremium;

/** Follows regression links from `exercise`, nearest first. Guards against accidental cycles. */
export const regressionChain = (exercise: Exercise): Exercise[] => {
  const chain: Exercise[] = [];
  const seen = new Set([exercise.id]);
  let next = exercise.regressionId ? BY_ID.get(exercise.regressionId) : undefined;
  while (next && !seen.has(next.id)) {
    chain.push(next);
    seen.add(next.id);
    next = next.regressionId ? BY_ID.get(next.regressionId) : undefined;
  }
  return chain;
};
