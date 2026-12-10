import { both, pose } from '../engine/poseHelpers';

import type { ExerciseAnimation, Pose } from '../engine/types';

// Left foot forward, right heel up; torso tall.
const TOP: Pose = pose(
  { hip_l: [-25, 0, 4], knee_l: [10, 0, 0], ankle_l: [15, 0, 0] },
  { hip_r: [20, 0, -4], knee_r: [10, 0, 0], ankle_r: [20, 0, 0] },
  both('shoulder', [0, 0, 8]),
);

// Front thigh level, front shin vertical, back knee just above the floor.
const BOTTOM: Pose = pose(
  { hip_l: [-90, 0, 4], knee_l: [90, 0, 0], ankle_l: [0, 0, 0] },
  { hip_r: [10, 0, -4], knee_r: [80, 0, 0], ankle_r: [-30, 0, 0] },
  both('shoulder', [0, 0, 8]),
);

export const splitSquatAnimation: ExerciseAnimation = {
  duration: 3,
  anchor: 'feet',
  framing: 'standing',
  camera: 'side',
  props: [],
  keyframes: [
    { t: 0, pose: TOP },
    { t: 0.45, pose: BOTTOM },
    { t: 0.55, pose: BOTTOM },
    { t: 1, pose: TOP },
  ],
  phases: [
    { at: 0, action: 'lower', breath: 'inhale' },
    { at: 0.5, action: 'drive', breath: 'exhale' },
  ],
};
