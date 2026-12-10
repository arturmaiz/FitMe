import type { Vec3 } from '../mannequin/skeleton';
import type { Pose } from './types';

type Limb = 'shoulder' | 'elbow' | 'wrist' | 'hip' | 'knee' | 'ankle';

/** Mirrors a left-side rotation onto the right side. */
export const mirror = ([x, y, z]: Vec3): Vec3 => [x, -y, -z];

/** The same rotation on both sides, mirrored for the right: `both('hip', [-90, 0, 10])`. */
export const both = (limb: Limb, rotation: Vec3): Pose => ({
  [`${limb}_l`]: rotation,
  [`${limb}_r`]: mirror(rotation),
});

/** Merges pose fragments; later fragments win. */
export const pose = (...parts: Pose[]): Pose => {
  const merged: Pose = {};
  for (const part of parts) Object.assign(merged, part);
  return merged;
};

/** Swaps the left and right sides of a pose, for alternating moves. */
export const swapSides = (source: Pose): Pose => {
  const swapped: Record<string, Vec3> = {};
  for (const [joint, rotation] of Object.entries<Vec3>(source)) {
    const other = joint.endsWith('_l')
      ? joint.replace(/_l$/, '_r')
      : joint.endsWith('_r')
        ? joint.replace(/_r$/, '_l')
        : joint;
    swapped[other] = joint === other ? [rotation[0], -rotation[1], -rotation[2]] : mirror(rotation);
  }
  return swapped;
};
