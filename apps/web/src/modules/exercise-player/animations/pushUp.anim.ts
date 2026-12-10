import { both, pose } from '../engine/poseHelpers';

import type { ExerciseAnimation, Pose } from '../engine/types';

// Face-down plank on straight arms; hands under the shoulders.
const TOP: Pose = pose({ pelvis: [75, 0, 0], neck: [-10, 0, 0] }, both('shoulder', [-75, 0, 10]));

// Chest just above the floor, elbows bent back alongside the ribs.
const BOTTOM: Pose = pose(
  { pelvis: [88, 0, 0], neck: [-10, 0, 0] },
  both('shoulder', [25, 0, 18]),
  both('elbow', [-105, 0, 0]),
);

export const pushUpAnimation: ExerciseAnimation = {
  duration: 2.6,
  anchor: 'feet',
  framing: 'floor',
  camera: 'side',
  props: ['mat'],
  keyframes: [
    { t: 0, pose: TOP },
    { t: 0.45, pose: BOTTOM },
    { t: 0.52, pose: BOTTOM },
    { t: 1, pose: TOP },
  ],
  phases: [
    { at: 0, action: 'lower', breath: 'inhale' },
    { at: 0.5, action: 'press', breath: 'exhale' },
  ],
};

// Forearm plank: upper arms vertical, forearms flat; a slow breathing hold.
const PLANK: Pose = pose(
  { pelvis: [80, 0, 0], neck: [-8, 0, 0] },
  both('shoulder', [-80, 0, 8]),
  both('elbow', [-90, 0, 0]),
);

export const plankAnimation: ExerciseAnimation = {
  duration: 4,
  anchor: 'feet',
  framing: 'floor',
  camera: 'side',
  props: ['mat'],
  keyframes: [
    { t: 0, pose: PLANK },
    { t: 0.5, pose: pose(PLANK, { chest: [-2, 0, 0] }) },
    { t: 1, pose: PLANK },
  ],
  phases: [{ at: 0, action: 'hold', breath: 'steady' }],
};
