import { BODY_REGIONS, type BodyRegion } from '../schemas/constants.ts';
import { REGION_STRESS_TAGS } from './contraindications.ts';

import type { Exercise } from '../catalog/types.ts';
import type { SafetyContext } from './evaluateExercise.ts';

/** The body regions an exercise loads, in body-map order. Empty for unloaded moves. */
export const regionsLoadedBy = (exercise: Exercise): BodyRegion[] =>
  BODY_REGIONS.filter((region) =>
    REGION_STRESS_TAGS[region].some((tag) => exercise.stressTags.includes(tag)),
  );

/**
 * The safety context for a mid-workout "this hurts": the user's stored context, with the painful
 * regions treated as severe (severity 3) for the rest of the session. Anything that loads them is
 * blocked, so `findSubstitutes` only offers moves that spare them.
 */
export const withPainIn = (
  context: SafetyContext,
  regions: readonly BodyRegion[],
): SafetyContext => ({
  ...context,
  conditions: [
    ...context.conditions.filter((condition) => !regions.includes(condition.region)),
    ...regions.map((region) => ({ region, severity: 3 as const })),
  ],
});
