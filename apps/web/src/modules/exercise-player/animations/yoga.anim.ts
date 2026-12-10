import { both, pose } from '../engine/poseHelpers';
import { QUADRUPED } from './core.anim';

import type { ExerciseAnimation, Pose } from '../engine/types';

// Hips on heels, torso folded over the thighs, arms long on the floor.
const CHILD: Pose = pose(
  { pelvis: [110, 0, 0], neck: [10, 0, 0] },
  both('hip', [-155, 0, 6]),
  both('knee', [135, 0, 0]),
  both('ankle', [90, 0, 0]),
  both('shoulder', [-190, 0, 8]),
);

export const childsPoseAnimation: ExerciseAnimation = {
  duration: 5,
  anchor: 'feet',
  framing: 'floor',
  camera: 'side',
  props: ['mat'],
  keyframes: [
    { t: 0, pose: CHILD },
    { t: 0.5, pose: pose(CHILD, { spine: [-4, 0, 0], chest: [-3, 0, 0] }) },
    { t: 1, pose: CHILD },
  ],
  phases: [
    { at: 0, action: 'breathe', breath: 'inhale' },
    { at: 0.5, action: 'breathe', breath: 'exhale' },
  ],
};

const CAT: Pose = pose(QUADRUPED, {
  pelvis: [86, 0, 0],
  spine: [-22, 0, 0],
  chest: [6, 0, 0],
  neck: [35, 0, 0],
  hip_l: [-86, 0, 2],
  hip_r: [-86, 0, -2],
  shoulder_l: [-70, 0, 4],
  shoulder_r: [-70, 0, -4],
});
const COW: Pose = pose(QUADRUPED, {
  pelvis: [72, 0, 0],
  spine: [16, 0, 0],
  chest: [4, 0, 0],
  neck: [-35, 0, 0],
  hip_l: [-72, 0, 2],
  hip_r: [-72, 0, -2],
  shoulder_l: [-92, 0, 4],
  shoulder_r: [-92, 0, -4],
});

export const catCowAnimation: ExerciseAnimation = {
  duration: 5,
  anchor: 'hands',
  framing: 'floor',
  camera: 'side',
  props: ['mat'],
  keyframes: [
    { t: 0, pose: COW },
    { t: 0.5, pose: CAT },
    { t: 1, pose: COW },
  ],
  phases: [
    { at: 0, action: 'breathe', breath: 'exhale' },
    { at: 0.5, action: 'breathe', breath: 'inhale' },
  ],
};

// Inverted V: arms continue the line of the back, legs straight, heels reaching down.
const DOWN_DOG: Pose = pose(
  { pelvis: [135, 0, 0], neck: [-5, 0, 0] },
  both('shoulder', [-180, 0, 6]),
  both('hip', [-90, 0, 3]),
  both('ankle', [-40, 0, 0]),
);

export const downwardDogAnimation: ExerciseAnimation = {
  duration: 5,
  anchor: 'feet',
  framing: 'floor',
  camera: 'side',
  props: ['mat'],
  keyframes: [
    { t: 0, pose: DOWN_DOG },
    {
      t: 0.5,
      pose: pose(
        DOWN_DOG,
        { pelvis: [130, 0, 0] },
        both('hip', [-85, 0, 3]),
        both('knee', [12, 0, 0]),
        both('ankle', [-50, 0, 0]),
      ),
    },
    { t: 1, pose: DOWN_DOG },
  ],
  phases: [
    { at: 0, action: 'hold', breath: 'inhale' },
    { at: 0.5, action: 'hold', breath: 'exhale' },
  ],
};

// Seen from the front: wide stance, left knee bent out over the ankle, arms long, gaze left.
const WARRIOR: Pose = pose(
  { neck: [0, 60, 0] },
  { hip_l: [0, 0, 50], knee_l: [0, 0, -50], ankle_l: [0, 0, 0] },
  { hip_r: [0, 0, -28], ankle_r: [0, 0, 28] },
  both('shoulder', [0, 0, 90]),
);
const WIDE: Pose = pose(
  { hip_l: [0, 0, 22], ankle_l: [0, 0, -22] },
  { hip_r: [0, 0, -22], ankle_r: [0, 0, 22] },
  both('shoulder', [0, 0, 8]),
);

export const warriorTwoAnimation: ExerciseAnimation = {
  duration: 6,
  anchor: 'none',
  framing: 'standing',
  camera: 'front',
  props: ['mat'],
  keyframes: [
    { t: 0, pose: WIDE },
    { t: 0.3, pose: WARRIOR },
    { t: 0.8, pose: WARRIOR },
    { t: 1, pose: WIDE },
  ],
  phases: [
    { at: 0, action: 'reach', breath: 'inhale' },
    { at: 0.3, action: 'hold', breath: 'steady' },
    { at: 0.8, action: 'return', breath: 'exhale' },
  ],
};
