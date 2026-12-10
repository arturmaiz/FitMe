import { getExercise } from '../catalog/catalog.ts';

import type { MovementPattern } from '../catalog/stressTags.ts';
import type { LoggedSet } from './types.ts';

/** How far back a pain report keeps its movement pattern out of new plans. */
export const PAIN_LOOKBACK_DAYS = 28;

/**
 * Movement patterns the user recently reported pain in: the exercise of any set flagged as
 * painful, and the planned exercise behind any "this hurts" swap. The next plan leaves them out.
 */
export const painfulPatterns = (
  sets: readonly Pick<LoggedSet, 'exercise_id' | 'swapped_from_id' | 'pain_flag'>[],
): MovementPattern[] => {
  const patterns = new Set<MovementPattern>();
  for (const set of sets) {
    const ids = [set.swapped_from_id, set.pain_flag ? set.exercise_id : null];
    for (const id of ids) {
      const exercise = id ? getExercise(id) : undefined;
      if (exercise) patterns.add(exercise.pattern);
    }
  }
  return [...patterns].sort();
};
