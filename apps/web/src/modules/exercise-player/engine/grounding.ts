import { type Object3D, Vector3 } from 'three';

import { CONTACT_POINTS, type JointName } from '../mannequin/skeleton';

import type { Anchor } from './types';

const point = new Vector3();
const anchorA = new Vector3();
const anchorB = new Vector3();

const ANCHOR_JOINTS: Readonly<Record<Exclude<Anchor, 'none'>, [JointName, JointName]>> = {
  feet: ['ankle_l', 'ankle_r'],
  hands: ['wrist_l', 'wrist_r'],
};

/**
 * Places the posed figure on the floor: the lowest contact point touches y = 0 (plus `lift`), and
 * the anchor keeps its horizontal position from the first frame so planted feet don't slide.
 * `root` is the pelvis group; its matrices must be current for the joint rotations already set.
 */
export const placeOnGround = (
  root: Object3D,
  joints: Readonly<Record<JointName, Object3D>>,
  anchor: Anchor,
  lift: number,
  anchorTarget: Vector3 | null,
): Vector3 => {
  root.position.set(0, 0, 0);
  root.updateMatrixWorld(true);

  let lowest = Infinity;
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const contact of CONTACT_POINTS) {
    point.set(...contact.position).applyMatrix4(joints[contact.joint].matrixWorld);
    lowest = Math.min(lowest, point.y - contact.radius);
    minX = Math.min(minX, point.x);
    maxX = Math.max(maxX, point.x);
    minZ = Math.min(minZ, point.z);
    maxZ = Math.max(maxZ, point.z);
  }

  let current: Vector3;
  if (anchor === 'none') {
    current = anchorA.set(0, 0, 0);
  } else {
    const [a, b] = ANCHOR_JOINTS[anchor];
    anchorA.setFromMatrixPosition(joints[a].matrixWorld);
    anchorB.setFromMatrixPosition(joints[b].matrixWorld);
    current = anchorA.add(anchorB).multiplyScalar(0.5);
  }

  // First frame: centre the figure's footprint and remember where the anchor ended up.
  const target =
    anchorTarget ?? new Vector3(current.x - (minX + maxX) / 2, 0, current.z - (minZ + maxZ) / 2);
  root.position.set(target.x - current.x, lift - lowest, target.z - current.z);
  root.updateMatrixWorld(true);
  return target;
};
