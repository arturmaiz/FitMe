import type { Exercise } from './types.ts';

type ExerciseDefaults =
  | 'secondaryMuscles'
  | 'equipment'
  | 'stressTags'
  | 'measure'
  | 'regressionId'
  | 'progressionId'
  | 'animationKey'
  | 'isPremium';

/** Catalog entry with the common defaults filled in: bodyweight, reps, no links, free, no animation. */
export const defineExercise = (
  exercise: Omit<Exercise, ExerciseDefaults> & Partial<Pick<Exercise, ExerciseDefaults>>,
): Exercise => ({
  secondaryMuscles: [],
  equipment: [],
  stressTags: [],
  measure: 'reps',
  regressionId: null,
  progressionId: null,
  animationKey: null,
  isPremium: false,
  ...exercise,
});
