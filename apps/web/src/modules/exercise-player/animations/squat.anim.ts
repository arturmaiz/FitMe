import { both, pose } from '../engine/poseHelpers';

import type { ExerciseAnimation, Pose } from '../engine/types';

const STAND: Pose = pose(both('shoulder', [-10, 0, 4]), both('hip', [0, 0, 4]));

// Torso leans 35°, thighs near parallel, shins forward 30°, feet flat, arms out for balance.
const BOTTOM: Pose = pose(
  { pelvis: [35, 0, 0], neck: [-25, 0, 0] },
  both('hip', [-115, 0, 8]),
  both('knee', [110, 0, 0]),
  both('ankle', [-30, 0, 0]),
  both('shoulder', [-125, 0, 4]),
);

export const squatAnimation: ExerciseAnimation = {
  duration: 3.2,
  anchor: 'feet',
  framing: 'standing',
  camera: 'diagonal',
  props: [],
  keyframes: [
    { t: 0, pose: STAND },
    { t: 0.45, pose: BOTTOM },
    { t: 0.55, pose: BOTTOM },
    { t: 1, pose: STAND },
  ],
  phases: [
    { at: 0, action: 'lower', breath: 'inhale' },
    { at: 0.5, action: 'drive', breath: 'exhale' },
  ],
};

const HOLD_WEIGHT: Pose = pose(both('shoulder', [-20, 0, 12]), both('elbow', [-140, 0, 0]));

export const gobletSquatAnimation: ExerciseAnimation = {
  ...squatAnimation,
  props: ['goblet'],
  keyframes: [
    { t: 0, pose: pose(STAND, HOLD_WEIGHT) },
    { t: 0.45, pose: pose(BOTTOM, HOLD_WEIGHT, both('shoulder', [-55, 0, 12])) },
    { t: 0.55, pose: pose(BOTTOM, HOLD_WEIGHT, both('shoulder', [-55, 0, 12])) },
    { t: 1, pose: pose(STAND, HOLD_WEIGHT) },
  ],
};
