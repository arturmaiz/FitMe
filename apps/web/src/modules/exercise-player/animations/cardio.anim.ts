import { both, pose, swapSides } from '../engine/poseHelpers';

import type { ExerciseAnimation, Pose } from '../engine/types';

// Left leg reaching forward, right leg pushing off behind; arms swing opposite.
const STRIDE: Pose = pose(
  { pelvis: [8, 0, 0], chest: [4, 0, 0] },
  { hip_l: [-35, 0, 2], knee_l: [20, 0, 0], ankle_l: [-5, 0, 0] },
  { hip_r: [25, 0, -2], knee_r: [60, 0, 0], ankle_r: [25, 0, 0] },
  { shoulder_l: [35, 0, 8], shoulder_r: [-40, 0, -8] },
  both('elbow', [-90, 0, 0]),
);
// Left foot under the body, right knee swinging through.
const PASS: Pose = pose(
  { pelvis: [8, 0, 0], chest: [4, 0, 0] },
  { hip_l: [0, 0, 2], knee_l: [25, 0, 0], ankle_l: [0, 0, 0] },
  { hip_r: [-20, 0, -2], knee_r: [105, 0, 0], ankle_r: [10, 0, 0] },
  { shoulder_l: [0, 0, 8], shoulder_r: [0, 0, -8] },
  both('elbow', [-90, 0, 0]),
);

export const runAnimation: ExerciseAnimation = {
  duration: 0.75,
  anchor: 'none',
  framing: 'standing',
  camera: 'side',
  props: [],
  keyframes: [
    { t: 0, pose: STRIDE, ease: 'linear' },
    { t: 0.25, pose: PASS, lift: 0.04, ease: 'linear' },
    { t: 0.5, pose: swapSides(STRIDE), ease: 'linear' },
    { t: 0.75, pose: swapSides(PASS), lift: 0.04, ease: 'linear' },
    { t: 1, pose: STRIDE },
  ],
  phases: [{ at: 0, action: 'stride', breath: 'steady' }],
};

const ARMS_DOWN: Pose = both('shoulder', [0, 0, 6]);
const JACK_OPEN: Pose = pose(
  both('shoulder', [0, 0, 160]),
  both('hip', [0, 0, 14]),
  both('ankle', [0, 0, -14]),
);

export const jumpingJackAnimation: ExerciseAnimation = {
  duration: 1.1,
  anchor: 'none',
  framing: 'standing',
  camera: 'front',
  props: [],
  keyframes: [
    { t: 0, pose: ARMS_DOWN },
    {
      t: 0.25,
      pose: pose(ARMS_DOWN, both('shoulder', [0, 0, 80]), both('hip', [0, 0, 7])),
      lift: 0.08,
    },
    { t: 0.5, pose: JACK_OPEN },
    { t: 0.75, pose: pose(both('shoulder', [0, 0, 80]), both('hip', [0, 0, 7])), lift: 0.08 },
    { t: 1, pose: ARMS_DOWN },
  ],
  phases: [
    { at: 0, action: 'jump', breath: 'exhale' },
    { at: 0.5, action: 'jump', breath: 'inhale' },
  ],
};

const STEP_OUT: Pose = pose(both('shoulder', [0, 0, 150]), {
  hip_l: [0, 0, 22],
  ankle_l: [0, 0, -22],
});

export const stepJackAnimation: ExerciseAnimation = {
  duration: 2.4,
  anchor: 'none',
  framing: 'standing',
  camera: 'front',
  props: [],
  keyframes: [
    { t: 0, pose: ARMS_DOWN },
    { t: 0.25, pose: STEP_OUT },
    { t: 0.5, pose: ARMS_DOWN },
    { t: 0.75, pose: swapSides(STEP_OUT) },
    { t: 1, pose: ARMS_DOWN },
  ],
  phases: [
    { at: 0, action: 'step', breath: 'inhale' },
    { at: 0.25, action: 'return', breath: 'exhale' },
    { at: 0.5, action: 'step', breath: 'inhale' },
    { at: 0.75, action: 'return', breath: 'exhale' },
  ],
};

// Left knee at hip height, right arm forward.
const KNEE_UP: Pose = pose(
  { hip_l: [-90, 0, 2], knee_l: [95, 0, 0], ankle_l: [20, 0, 0] },
  { shoulder_l: [30, 0, 8], shoulder_r: [-50, 0, -8] },
  both('elbow', [-90, 0, 0]),
);

export const highKneesAnimation: ExerciseAnimation = {
  duration: 0.7,
  anchor: 'none',
  framing: 'standing',
  camera: 'diagonal',
  props: [],
  keyframes: [
    { t: 0, pose: KNEE_UP },
    { t: 0.25, pose: both('elbow', [-90, 0, 0]), lift: 0.05 },
    { t: 0.5, pose: swapSides(KNEE_UP) },
    { t: 0.75, pose: both('elbow', [-90, 0, 0]), lift: 0.05 },
    { t: 1, pose: KNEE_UP },
  ],
  phases: [{ at: 0, action: 'stride', breath: 'steady' }],
};
