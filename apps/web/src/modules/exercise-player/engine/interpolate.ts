import { Euler, MathUtils, Quaternion } from 'three';

import { JOINT_NAMES, type JointName } from '../mannequin/skeleton';

import type { EaseName, ExerciseAnimation } from './types';

const EASE: Readonly<Record<EaseName, (u: number) => number>> = {
  linear: (u) => u,
  in: (u) => u * u * u,
  out: (u) => 1 - (1 - u) ** 3,
  inOut: (u) => (u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2),
};

const toQuaternion = (degrees: readonly [number, number, number] | undefined): Quaternion =>
  new Quaternion().setFromEuler(
    new Euler(
      MathUtils.degToRad(degrees?.[0] ?? 0),
      MathUtils.degToRad(degrees?.[1] ?? 0),
      MathUtils.degToRad(degrees?.[2] ?? 0),
      'XYZ',
    ),
  );

interface CompiledKeyframe {
  t: number;
  lift: number;
  ease: (u: number) => number;
  rotations: Record<JointName, Quaternion>;
}

export interface SampledPose {
  rotations: Record<JointName, Quaternion>;
  lift: number;
}

/** Precomputes quaternions once per animation, so sampling a frame allocates nothing new. */
export const compileAnimation = (animation: ExerciseAnimation) => {
  const keyframes: CompiledKeyframe[] = animation.keyframes.map((keyframe) => ({
    t: keyframe.t,
    lift: keyframe.lift ?? 0,
    ease: EASE[keyframe.ease ?? 'inOut'],
    rotations: Object.fromEntries(
      JOINT_NAMES.map((joint) => [joint, toQuaternion(keyframe.pose[joint])]),
    ) as Record<JointName, Quaternion>,
  }));

  const out: SampledPose = {
    rotations: Object.fromEntries(JOINT_NAMES.map((joint) => [joint, new Quaternion()])) as Record<
      JointName,
      Quaternion
    >,
    lift: 0,
  };

  /** The pose at loop position `t` (0–1), slerped between the surrounding keyframes. */
  const sample = (t: number): SampledPose => {
    const position = MathUtils.clamp(t, 0, 1);
    let index = keyframes.findIndex((keyframe) => keyframe.t > position) - 1;
    if (index < 0) index = keyframes.length - 2;
    const from = keyframes[Math.max(index, 0)];
    const to = keyframes[Math.max(index, 0) + 1] ?? from;
    if (!from || !to) return out;
    const span = to.t - from.t;
    const u = span > 0 ? from.ease(MathUtils.clamp((position - from.t) / span, 0, 1)) : 0;
    for (const joint of JOINT_NAMES) {
      out.rotations[joint].slerpQuaternions(from.rotations[joint], to.rotations[joint], u);
    }
    out.lift = MathUtils.lerp(from.lift, to.lift, u);
    return out;
  };

  return { sample };
};

export type CompiledAnimation = ReturnType<typeof compileAnimation>;
