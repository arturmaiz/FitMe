import { both, pose } from '../engine/poseHelpers';

import type { ExerciseAnimation, Pose } from '../engine/types';

// Elbows out and down, forearms vertical, weights at shoulder height.
const RACK: Pose = pose(both('shoulder', [-10, 0, 85]), both('elbow', [0, 0, 95]));
const LOCKOUT: Pose = pose(both('shoulder', [-5, 0, 172]), both('elbow', [0, 0, 8]));

export const overheadPressAnimation: ExerciseAnimation = {
  duration: 2.8,
  anchor: 'feet',
  framing: 'standing',
  camera: 'front',
  props: ['dumbbells'],
  keyframes: [
    { t: 0, pose: RACK },
    { t: 0.4, pose: LOCKOUT },
    { t: 0.5, pose: LOCKOUT },
    { t: 1, pose: RACK },
  ],
  phases: [
    { at: 0, action: 'press', breath: 'exhale' },
    { at: 0.5, action: 'lower', breath: 'inhale' },
  ],
};

// Arms out at shoulder height, drawing slow circles.
export const armCirclesAnimation: ExerciseAnimation = {
  duration: 2.4,
  anchor: 'feet',
  framing: 'standing',
  camera: 'front',
  props: [],
  keyframes: [
    { t: 0, pose: both('shoulder', [-18, 0, 90]), ease: 'linear' },
    { t: 0.25, pose: both('shoulder', [0, 0, 108]), ease: 'linear' },
    { t: 0.5, pose: both('shoulder', [18, 0, 90]), ease: 'linear' },
    { t: 0.75, pose: both('shoulder', [0, 0, 72]), ease: 'linear' },
    { t: 1, pose: both('shoulder', [-18, 0, 90]) },
  ],
  phases: [{ at: 0, action: 'circle', breath: 'steady' }],
};
