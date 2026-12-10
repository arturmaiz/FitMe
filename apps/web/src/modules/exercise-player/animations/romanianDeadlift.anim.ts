import { both, pose } from '../engine/poseHelpers';

import type { ExerciseAnimation, Pose } from '../engine/types';

const STAND: Pose = pose(both('shoulder', [-4, 0, 6]), both('hip', [0, 0, 4]));

// Hips back, flat back at 70°, soft knees, arms hanging straight under the shoulders.
const HINGED: Pose = pose(
  { pelvis: [70, 0, 0], neck: [-15, 0, 0] },
  both('hip', [-80, 0, 4]),
  both('knee', [15, 0, 0]),
  both('ankle', [-5, 0, 0]),
  both('shoulder', [-70, 0, 6]),
);

export const romanianDeadliftAnimation: ExerciseAnimation = {
  duration: 3.6,
  anchor: 'feet',
  framing: 'standing',
  camera: 'side',
  props: ['dumbbells'],
  keyframes: [
    { t: 0, pose: STAND },
    { t: 0.5, pose: HINGED },
    { t: 0.58, pose: HINGED },
    { t: 1, pose: STAND },
  ],
  phases: [
    { at: 0, action: 'lower', breath: 'inhale' },
    { at: 0.55, action: 'drive', breath: 'exhale' },
  ],
};

// Hinged at 55° with a fixed torso; the elbows drive back and up.
const ROW_BASE: Pose = pose(
  { pelvis: [55, 0, 0], neck: [-12, 0, 0] },
  both('hip', [-65, 0, 4]),
  both('knee', [20, 0, 0]),
  both('ankle', [-10, 0, 0]),
  both('shoulder', [-55, 0, 6]),
);
const ROW_TOP: Pose = pose(ROW_BASE, both('shoulder', [5, 0, 14]), both('elbow', [-60, 0, 0]));

export const bentOverRowAnimation: ExerciseAnimation = {
  duration: 2.6,
  anchor: 'feet',
  framing: 'standing',
  camera: 'side',
  props: ['dumbbells'],
  keyframes: [
    { t: 0, pose: ROW_BASE },
    { t: 0.4, pose: ROW_TOP },
    { t: 0.5, pose: ROW_TOP },
    { t: 1, pose: ROW_BASE },
  ],
  phases: [
    { at: 0, action: 'pull', breath: 'exhale' },
    { at: 0.5, action: 'lower', breath: 'inhale' },
  ],
};
