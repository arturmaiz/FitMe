import type { LoadLevel, StressTag } from '../catalog/stressTags.ts';
import type { BodyRegion, Severity } from '../schemas/constants.ts';

/** The stress tags that load each body region. An injury there makes these movements risky. */
export const REGION_STRESS_TAGS: Readonly<Record<BodyRegion, readonly StressTag[]>> = {
  shoulder: ['overhead_press', 'shoulder_horizontal_load', 'shoulder_end_range', 'hanging'],
  knee: ['deep_knee_flexion', 'kneeling', 'single_leg_knee_load', 'impact'],
  lower_back: ['loaded_spinal_flexion', 'loaded_spinal_extension', 'spinal_rotation', 'axial_load'],
  hip: ['deep_hip_flexion', 'hip_end_range', 'single_leg_knee_load', 'impact'],
  wrist: ['wrist_extension_load', 'grip_load'],
  ankle: ['ankle_load', 'impact'],
  neck: ['neck_load', 'axial_load'],
  elbow: ['elbow_flexion_load', 'elbow_extension_load', 'grip_load', 'hanging'],
};

const LOAD_RANK: Readonly<Record<LoadLevel, number>> = { low: 0, moderate: 1, high: 2 };

/**
 * The lightest load that is blocked at each severity, for exercises that stress the region:
 * severe (3) blocks everything related; mild and moderate (1–2) block only high-load variants.
 */
const BLOCKED_FROM: Readonly<Record<Severity, LoadLevel>> = { 1: 'high', 2: 'high', 3: 'low' };

export const isBlockedLoad = (severity: Severity, load: LoadLevel): boolean =>
  LOAD_RANK[load] >= LOAD_RANK[BLOCKED_FROM[severity]];

export const loadRank = (load: LoadLevel): number => LOAD_RANK[load];
