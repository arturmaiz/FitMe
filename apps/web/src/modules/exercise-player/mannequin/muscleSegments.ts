import type { Muscle } from '@hayde/domain';

/** Which mannequin segments light up when a muscle is a target. */
export const MUSCLE_SEGMENTS: Readonly<Record<Muscle, readonly string[]>> = {
  chest: ['chest'],
  upper_back: ['chest'],
  lats: ['chest'],
  shoulders: ['upper_arm_l', 'upper_arm_r'],
  biceps: ['upper_arm_l', 'upper_arm_r'],
  triceps: ['upper_arm_l', 'upper_arm_r'],
  forearms: ['forearm_l', 'forearm_r'],
  core: ['abdomen'],
  obliques: ['abdomen'],
  lower_back: ['abdomen'],
  glutes: ['pelvis'],
  hip_flexors: ['pelvis'],
  adductors: ['thigh_l', 'thigh_r'],
  quads: ['thigh_l', 'thigh_r'],
  hamstrings: ['thigh_l', 'thigh_r'],
  calves: ['shin_l', 'shin_r'],
};

export const highlightedSegments = (muscles: readonly Muscle[]): Set<string> =>
  new Set(muscles.flatMap((muscle) => MUSCLE_SEGMENTS[muscle]));
