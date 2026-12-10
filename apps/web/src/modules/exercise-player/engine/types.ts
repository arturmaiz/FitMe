import type { JointName, Vec3 } from '../mannequin/skeleton';

/** Joint rotations in degrees (Euler XYZ). Joints left out are at rest (0, 0, 0). */
export type Pose = Partial<Record<JointName, Vec3>>;

export type EaseName = 'linear' | 'in' | 'out' | 'inOut';

export interface Keyframe {
  /** Position in the loop, 0–1. The first keyframe is at 0 and the last at 1. */
  t: number;
  pose: Pose;
  /** Height above the ground in metres, for jumps and running flight. */
  lift?: number;
  /** Easing from this keyframe to the next. Defaults to `inOut`. */
  ease?: EaseName;
}

export const PHASE_ACTIONS = [
  'lower',
  'drive',
  'hold',
  'reach',
  'return',
  'pull',
  'press',
  'lift',
  'step',
  'jump',
  'stride',
  'breathe',
  'circle',
] as const;
export type PhaseAction = (typeof PHASE_ACTIONS)[number];

export type Breath = 'inhale' | 'exhale' | 'steady';

export interface Phase {
  at: number;
  action: PhaseAction;
  breath: Breath;
}

export type CameraPreset = 'front' | 'side' | 'diagonal';
export type PropKind = 'dumbbells' | 'goblet' | 'mat';

/**
 * - `feet` / `hands`: that point stays planted and the body moves around it.
 * - `none`: the pelvis stays centred, e.g. for running on the spot.
 */
export type Anchor = 'feet' | 'hands' | 'none';

export interface ExerciseAnimation {
  /** Seconds per loop at 1× speed. */
  duration: number;
  anchor: Anchor;
  /** Standing moves frame the whole figure; floor moves frame lower and closer. */
  framing: 'standing' | 'floor';
  camera: CameraPreset;
  props: readonly PropKind[];
  keyframes: readonly Keyframe[];
  phases: readonly Phase[];
}
