import { both, pose } from '../engine/poseHelpers';

import type { ExerciseAnimation, Pose } from '../engine/types';

// Face-up, knees bent, feet flat; the arms lie along the body.
const DOWN: Pose = pose(
  { pelvis: [-90, 0, 0] },
  both('hip', [-55, 0, 6]),
  both('knee', [125, 0, 0]),
  both('ankle', [20, 0, 0]),
  both('shoulder', [0, 0, 10]),
);

// Hips lift into a line from shoulders to knees: the torso tilts head-down, feet stay put.
const UP: Pose = pose(
  DOWN,
  { pelvis: [-118, 0, 0], neck: [28, 0, 0] },
  both('hip', [0, 0, 6]),
  both('knee', [98, 0, 0]),
  both('shoulder', [28, 0, 10]),
);

export const gluteBridgeAnimation: ExerciseAnimation = {
  duration: 3,
  anchor: 'feet',
  framing: 'floor',
  camera: 'side',
  props: ['mat'],
  keyframes: [
    { t: 0, pose: DOWN },
    { t: 0.4, pose: UP },
    { t: 0.55, pose: UP },
    { t: 1, pose: DOWN },
  ],
  phases: [
    { at: 0, action: 'lift', breath: 'exhale' },
    { at: 0.4, action: 'hold', breath: 'steady' },
    { at: 0.55, action: 'lower', breath: 'inhale' },
  ],
};
