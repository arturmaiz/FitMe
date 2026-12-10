import { useMemo } from 'react';

import {
  EXERCISES,
  findSubstitutes,
  isExerciseInTier,
  withPainIn,
  type BodyRegion,
  type Exercise,
  type Substitute,
} from '@hayde/domain';

import { useTier } from '@features/billing';
import { useSafetyContext } from '@features/library';

const LIMIT = 3;

/**
 * Safe alternatives for an exercise that hurts. The painful regions count as severe on top of the
 * user's stored injuries, so every option spares them. Options come from the user's tier and
 * equipment; the safety filter itself never depends on the tier.
 */
export const usePainSubstitutes = (
  exercise: Exercise | undefined,
  regions: readonly BodyRegion[],
): { substitutes: Substitute[]; isPending: boolean } => {
  const { safety, equipment, isPending } = useSafetyContext();
  const tier = useTier();
  const tierValue = tier.data ?? 'free';

  const substitutes = useMemo(() => {
    if (!exercise) return [];
    const candidates = EXERCISES.filter((candidate) => isExerciseInTier(candidate, tierValue));
    return findSubstitutes(exercise, withPainIn(safety, regions), {
      candidates,
      limit: LIMIT,
      ...(equipment ? { equipment } : {}),
    });
  }, [exercise, regions, safety, equipment, tierValue]);

  return { substitutes, isPending: isPending || tier.isPending };
};
