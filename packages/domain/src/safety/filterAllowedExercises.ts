import { evaluateExercise, type SafetyContext, type SafetyVerdict } from './evaluateExercise.ts';

import type { Exercise } from '../catalog/types.ts';

export interface SafetyFilterResult {
  /** Safe to program, including exercises that need caution (planners prefer regressions). */
  allowed: Exercise[];
  /** IDs of allowed exercises that load an injured region at a tolerated level. */
  cautionIds: Set<string>;
  /** Excluded exercises with the verdict that excluded them. */
  blocked: { exercise: Exercise; verdict: SafetyVerdict }[];
}

/** Builds the allowlist the planner and the AI may choose from. */
export const filterAllowedExercises = (
  exercises: readonly Exercise[],
  context: SafetyContext,
): SafetyFilterResult => {
  const result: SafetyFilterResult = { allowed: [], cautionIds: new Set(), blocked: [] };
  for (const exercise of exercises) {
    const verdict = evaluateExercise(exercise, context);
    if (verdict.status === 'blocked') {
      result.blocked.push({ exercise, verdict });
      continue;
    }
    result.allowed.push(exercise);
    if (verdict.status === 'caution') result.cautionIds.add(exercise.id);
  }
  return result;
};
