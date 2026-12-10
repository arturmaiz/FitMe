import type { MovementPattern, Muscle } from '../../catalog/stressTags.ts';

/** One exercise slot of a strength session: acceptable patterns (best first), optional muscles. */
export interface StrengthSlot {
  patterns: readonly MovementPattern[];
  muscles?: readonly Muscle[];
}

export type StrengthDay = 'full' | 'upper' | 'lower';

export interface StrengthBlueprint {
  title: string;
  /** Slots in priority order: the first three always run, the rest fill the time available. */
  slots: readonly StrengthSlot[];
  warmup: readonly string[];
  cooldown: readonly string[];
}

export const STRENGTH_BLUEPRINTS: Readonly<Record<StrengthDay, StrengthBlueprint>> = {
  full: {
    title: 'Full body',
    slots: [
      { patterns: ['squat', 'lunge'] },
      { patterns: ['push_horizontal', 'push_vertical'] },
      { patterns: ['hinge'] },
      { patterns: ['pull_horizontal', 'pull_vertical'] },
      { patterns: ['core_stability'] },
      { patterns: ['lunge', 'squat'] },
      { patterns: ['push_vertical', 'push_horizontal'] },
      { patterns: ['carry', 'core_rotation'] },
    ],
    warmup: ['arm_circles', 'ankle_rocks', 'cat_cow'],
    cooldown: ['hamstring_stretch', 'childs_pose', 'hip_flexor_stretch'],
  },
  upper: {
    title: 'Upper body',
    slots: [
      { patterns: ['push_horizontal'] },
      { patterns: ['pull_horizontal'] },
      { patterns: ['push_vertical', 'push_horizontal'] },
      { patterns: ['pull_vertical', 'pull_horizontal'] },
      { patterns: ['isolation'], muscles: ['biceps', 'triceps', 'shoulders'] },
      { patterns: ['core_stability'] },
      { patterns: ['carry', 'core_rotation'] },
    ],
    warmup: ['arm_circles', 'band_pull_apart', 'cat_cow'],
    cooldown: ['childs_pose', 'open_book', 'chin_tucks'],
  },
  lower: {
    title: 'Lower body',
    slots: [
      { patterns: ['squat'] },
      { patterns: ['hinge'] },
      { patterns: ['lunge'] },
      { patterns: ['isolation'], muscles: ['calves', 'glutes', 'hamstrings', 'quads'] },
      { patterns: ['core_stability'] },
      { patterns: ['core_rotation', 'carry'] },
      { patterns: ['hinge', 'squat'] },
    ],
    warmup: ['ankle_rocks', 'worlds_greatest_stretch', 'cat_cow', 'arm_circles'],
    cooldown: ['hamstring_stretch', 'hip_flexor_stretch', 'childs_pose'],
  },
};

/** Strength day types for a given number of strength sessions in the week. */
export const strengthSplit = (count: number): StrengthDay[] => {
  const splits: Record<number, StrengthDay[]> = {
    1: ['full'],
    2: ['full', 'full'],
    3: ['full', 'full', 'full'],
    4: ['upper', 'lower', 'upper', 'lower'],
    5: ['upper', 'lower', 'full', 'upper', 'lower'],
    6: ['upper', 'lower', 'full', 'upper', 'lower', 'full'],
  };
  return splits[Math.min(Math.max(count, 0), 6)] ?? [];
};
