import { both, pose, swapSides } from '../engine/poseHelpers';

import type { ExerciseAnimation, Pose } from '../engine/types';

// Face-up "tabletop": arms to the ceiling, hips and knees at 90°.
const DEAD_BUG_START: Pose = pose(
  { pelvis: [-90, 0, 0] },
  both('shoulder', [-90, 0, 6]),
  both('hip', [-90, 0, 4]),
  both('knee', [90, 0, 0]),
);
// Left arm reaches overhead while the right leg straightens towards the floor.
const DEAD_BUG_REACH: Pose = pose(DEAD_BUG_START, {
  shoulder_l: [-170, 0, 6],
  hip_r: [-15, 0, -4],
  knee_r: [5, 0, 0],
});

export const deadBugAnimation: ExerciseAnimation = {
  duration: 5,
  anchor: 'none',
  framing: 'floor',
  camera: 'diagonal',
  props: ['mat'],
  keyframes: [
    { t: 0, pose: DEAD_BUG_START },
    { t: 0.25, pose: DEAD_BUG_REACH },
    { t: 0.5, pose: DEAD_BUG_START },
    { t: 0.75, pose: pose(DEAD_BUG_START, swapSides(DEAD_BUG_REACH), { pelvis: [-90, 0, 0] }) },
    { t: 1, pose: DEAD_BUG_START },
  ],
  phases: [
    { at: 0, action: 'reach', breath: 'exhale' },
    { at: 0.25, action: 'return', breath: 'inhale' },
    { at: 0.5, action: 'reach', breath: 'exhale' },
    { at: 0.75, action: 'return', breath: 'inhale' },
  ],
};

/** Hands under shoulders, knees under hips, tops of the feet on the floor. */
// Arms are longer than thighs, so the back slopes up slightly towards the shoulders.
export const QUADRUPED: Pose = pose(
  { pelvis: [78, 0, 0], neck: [-6, 0, 0] },
  both('shoulder', [-78, 0, 4]),
  both('hip', [-78, 0, 2]),
  both('knee', [90, 0, 0]),
  both('ankle', [90, 0, 0]),
);

const BIRD_DOG_REACH: Pose = pose(QUADRUPED, {
  shoulder_l: [-168, 0, 4],
  hip_r: [12, 0, -2],
  knee_r: [0, 0, 0],
  ankle_r: [20, 0, 0],
});

export const birdDogAnimation: ExerciseAnimation = {
  duration: 5,
  anchor: 'hands',
  framing: 'floor',
  camera: 'side',
  props: ['mat'],
  keyframes: [
    { t: 0, pose: QUADRUPED },
    { t: 0.25, pose: BIRD_DOG_REACH },
    { t: 0.5, pose: QUADRUPED },
    {
      t: 0.75,
      pose: pose(QUADRUPED, swapSides(BIRD_DOG_REACH), { pelvis: [78, 0, 0], neck: [-6, 0, 0] }),
    },
    { t: 1, pose: QUADRUPED },
  ],
  phases: [
    { at: 0, action: 'reach', breath: 'exhale' },
    { at: 0.25, action: 'return', breath: 'inhale' },
    { at: 0.5, action: 'reach', breath: 'exhale' },
    { at: 0.75, action: 'return', breath: 'inhale' },
  ],
};
