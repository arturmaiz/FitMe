import { EXERCISES, hasRequiredEquipment, isExerciseInTier } from '../catalog/catalog.ts';
import { filterAllowedExercises } from '../safety/filterAllowedExercises.ts';
import { levelRank, type PlannerInput } from './plannerInput.ts';

import type { Exercise } from '../catalog/types.ts';
import type { SafetyVerdict } from '../safety/evaluateExercise.ts';

export interface PlannerAllowlist {
  /** What the user could do ignoring injuries: tier, equipment and experience fit. */
  pool: Exercise[];
  /** The pool minus everything the safety engine blocks. Planners may only pick from here. */
  allowed: Exercise[];
  allowedIds: ReadonlySet<string>;
  /** Allowed exercises that load an injured region at a tolerated level. */
  cautionIds: ReadonlySet<string>;
  blocked: { exercise: Exercise; verdict: SafetyVerdict }[];
}

/**
 * The exercises a plan may contain. The safety filter runs for every tier; the tier only decides
 * which catalog rows are in the pool to begin with. Patterns the user recently reported pain in are
 * left out of the pool altogether.
 */
export const buildAllowlist = (input: PlannerInput): PlannerAllowlist => {
  const avoid = new Set(input.avoidPatterns ?? []);
  const pool = EXERCISES.filter(
    (exercise) =>
      isExerciseInTier(exercise, input.tier) &&
      hasRequiredEquipment(exercise, input.equipment) &&
      levelRank(exercise.difficulty) <= levelRank(input.experience) &&
      !avoid.has(exercise.pattern),
  );
  const result = filterAllowedExercises(pool, input.safety);
  return {
    pool,
    allowed: result.allowed,
    allowedIds: new Set(result.allowed.map((exercise) => exercise.id)),
    cautionIds: result.cautionIds,
    blocked: result.blocked,
  };
};
