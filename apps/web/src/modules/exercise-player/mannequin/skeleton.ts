/**
 * The mannequin's joint hierarchy. Units are metres; the figure stands on y = 0 and faces +Z, so
 * its left side is +X.
 *
 * Rotation conventions (degrees, Euler order XYZ, relative to the parent joint):
 * - X on a hanging limb: positive swings it backward, negative forward. So hip −X and shoulder −X
 *   are flexion, knee +X is flexion, elbow −X is flexion, ankle −X lifts the toes.
 * - X on the pelvis, spine, chest or neck: positive leans forward. The pelvis carries the whole
 *   body, so pelvis +90 is face-down and −90 is face-up.
 * - Z on a left limb: positive moves it out to the side. `both()` mirrors Y and Z for the right.
 */
export const JOINT_NAMES = [
  'pelvis',
  'spine',
  'chest',
  'neck',
  'shoulder_l',
  'elbow_l',
  'wrist_l',
  'shoulder_r',
  'elbow_r',
  'wrist_r',
  'hip_l',
  'knee_l',
  'ankle_l',
  'hip_r',
  'knee_r',
  'ankle_r',
] as const;

export type JointName = (typeof JOINT_NAMES)[number];

export type Vec3 = readonly [number, number, number];

interface JointDef {
  parent: JointName | null;
  /** Position relative to the parent joint in the rest pose. */
  offset: Vec3;
}

export const JOINTS: Readonly<Record<JointName, JointDef>> = {
  pelvis: { parent: null, offset: [0, 0.95, 0] },
  spine: { parent: 'pelvis', offset: [0, 0.12, 0] },
  chest: { parent: 'spine', offset: [0, 0.2, 0] },
  neck: { parent: 'chest', offset: [0, 0.22, 0] },
  shoulder_l: { parent: 'chest', offset: [0.19, 0.16, 0] },
  elbow_l: { parent: 'shoulder_l', offset: [0, -0.29, 0] },
  wrist_l: { parent: 'elbow_l', offset: [0, -0.26, 0] },
  shoulder_r: { parent: 'chest', offset: [-0.19, 0.16, 0] },
  elbow_r: { parent: 'shoulder_r', offset: [0, -0.29, 0] },
  wrist_r: { parent: 'elbow_r', offset: [0, -0.26, 0] },
  hip_l: { parent: 'pelvis', offset: [0.1, -0.06, 0] },
  knee_l: { parent: 'hip_l', offset: [0, -0.42, 0] },
  ankle_l: { parent: 'knee_l', offset: [0, -0.41, 0] },
  hip_r: { parent: 'pelvis', offset: [-0.1, -0.06, 0] },
  knee_r: { parent: 'hip_r', offset: [0, -0.42, 0] },
  ankle_r: { parent: 'knee_r', offset: [0, -0.41, 0] },
};

export const childrenOf = (joint: JointName | null): JointName[] =>
  JOINT_NAMES.filter((name) => JOINTS[name].parent === joint);

/** A body part drawn as a capsule (or a sphere when `length` is 0) inside its joint's group. */
export interface Segment {
  id: string;
  joint: JointName;
  position: Vec3;
  radius: number;
  length: number;
  /** Capsules run along Y; this rotates them (degrees). */
  rotation?: Vec3;
  scale?: Vec3;
}

export const SEGMENTS: readonly Segment[] = [
  {
    id: 'pelvis',
    joint: 'pelvis',
    position: [0, 0, 0],
    radius: 0.12,
    length: 0.1,
    rotation: [0, 0, 90],
    scale: [1, 1, 0.8],
  },
  {
    id: 'abdomen',
    joint: 'spine',
    position: [0, 0.08, 0],
    radius: 0.115,
    length: 0.08,
    scale: [1.05, 1, 0.8],
  },
  {
    id: 'chest',
    joint: 'chest',
    position: [0, 0.1, 0],
    radius: 0.14,
    length: 0.12,
    scale: [1.2, 1, 0.78],
  },
  { id: 'neck', joint: 'neck', position: [0, 0.03, 0], radius: 0.05, length: 0.04 },
  { id: 'head', joint: 'neck', position: [0, 0.14, 0.01], radius: 0.105, length: 0 },
  { id: 'upper_arm_l', joint: 'shoulder_l', position: [0, -0.145, 0], radius: 0.052, length: 0.2 },
  { id: 'forearm_l', joint: 'elbow_l', position: [0, -0.13, 0], radius: 0.045, length: 0.18 },
  { id: 'hand_l', joint: 'wrist_l', position: [0, -0.055, 0], radius: 0.045, length: 0.03 },
  { id: 'upper_arm_r', joint: 'shoulder_r', position: [0, -0.145, 0], radius: 0.052, length: 0.2 },
  { id: 'forearm_r', joint: 'elbow_r', position: [0, -0.13, 0], radius: 0.045, length: 0.18 },
  { id: 'hand_r', joint: 'wrist_r', position: [0, -0.055, 0], radius: 0.045, length: 0.03 },
  { id: 'thigh_l', joint: 'hip_l', position: [0, -0.21, 0], radius: 0.075, length: 0.29 },
  { id: 'shin_l', joint: 'knee_l', position: [0, -0.205, 0], radius: 0.06, length: 0.3 },
  {
    id: 'foot_l',
    joint: 'ankle_l',
    position: [0, -0.035, 0.045],
    radius: 0.04,
    length: 0.13,
    rotation: [90, 0, 0],
  },
  { id: 'thigh_r', joint: 'hip_r', position: [0, -0.21, 0], radius: 0.075, length: 0.29 },
  { id: 'shin_r', joint: 'knee_r', position: [0, -0.205, 0], radius: 0.06, length: 0.3 },
  {
    id: 'foot_r',
    joint: 'ankle_r',
    position: [0, -0.035, 0.045],
    radius: 0.04,
    length: 0.13,
    rotation: [90, 0, 0],
  },
];

/** Points that can touch the floor, with the body's thickness around them. */
export interface ContactPoint {
  joint: JointName;
  position: Vec3;
  radius: number;
}

export const CONTACT_POINTS: readonly ContactPoint[] = [
  { joint: 'neck', position: [0, 0.14, 0], radius: 0.105 },
  { joint: 'chest', position: [0, 0.1, 0], radius: 0.12 },
  { joint: 'spine', position: [0, 0.08, 0], radius: 0.1 },
  { joint: 'pelvis', position: [0, 0, 0], radius: 0.11 },
  ...(['l', 'r'] as const).flatMap((side): ContactPoint[] => [
    { joint: `elbow_${side}`, position: [0, 0, 0], radius: 0.045 },
    { joint: `wrist_${side}`, position: [0, -0.06, 0], radius: 0.04 },
    { joint: `knee_${side}`, position: [0, 0, 0], radius: 0.06 },
    { joint: `knee_${side}`, position: [0, -0.2, 0], radius: 0.06 },
    { joint: `ankle_${side}`, position: [0, -0.075, -0.04], radius: 0 },
    { joint: `ankle_${side}`, position: [0, -0.075, 0.13], radius: 0 },
  ]),
];
