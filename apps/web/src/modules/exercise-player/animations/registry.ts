import {
  highKneesAnimation,
  jumpingJackAnimation,
  runAnimation,
  stepJackAnimation,
} from './cardio.anim';
import { birdDogAnimation, deadBugAnimation } from './core.anim';
import { gluteBridgeAnimation } from './gluteBridge.anim';
import { armCirclesAnimation, overheadPressAnimation } from './overheadPress.anim';
import { plankAnimation, pushUpAnimation } from './pushUp.anim';
import { bentOverRowAnimation, romanianDeadliftAnimation } from './romanianDeadlift.anim';
import { splitSquatAnimation } from './splitSquat.anim';
import { gobletSquatAnimation, squatAnimation } from './squat.anim';
import {
  catCowAnimation,
  childsPoseAnimation,
  downwardDogAnimation,
  warriorTwoAnimation,
} from './yoga.anim';

import type { ExerciseAnimation } from '../engine/types';

/** Every authored animation, by the `animationKey` the catalog uses. */
export const ANIMATIONS: Readonly<Record<string, ExerciseAnimation>> = {
  squat: squatAnimation,
  goblet_squat: gobletSquatAnimation,
  glute_bridge: gluteBridgeAnimation,
  romanian_deadlift: romanianDeadliftAnimation,
  bent_over_row: bentOverRowAnimation,
  split_squat: splitSquatAnimation,
  push_up: pushUpAnimation,
  plank: plankAnimation,
  overhead_press: overheadPressAnimation,
  arm_circles: armCirclesAnimation,
  dead_bug: deadBugAnimation,
  bird_dog: birdDogAnimation,
  run: runAnimation,
  jumping_jack: jumpingJackAnimation,
  step_jack: stepJackAnimation,
  high_knees: highKneesAnimation,
  childs_pose: childsPoseAnimation,
  cat_cow: catCowAnimation,
  downward_dog: downwardDogAnimation,
  warrior_two: warriorTwoAnimation,
};

export const getAnimation = (key: string | null): ExerciseAnimation | undefined =>
  key ? ANIMATIONS[key] : undefined;

export const hasAnimation = (key: string | null): boolean => getAnimation(key) !== undefined;
