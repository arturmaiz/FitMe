/**
 * Stress tags describe what an exercise loads. The safety engine matches them against injured body
 * regions, so every tag must mean one specific joint stress, not a vague "hard".
 */
export const STRESS_TAGS = [
  'overhead_press',
  'shoulder_horizontal_load',
  'shoulder_end_range',
  'hanging',
  'deep_knee_flexion',
  'kneeling',
  'single_leg_knee_load',
  'loaded_spinal_flexion',
  'loaded_spinal_extension',
  'spinal_rotation',
  'axial_load',
  'deep_hip_flexion',
  'hip_end_range',
  'wrist_extension_load',
  'grip_load',
  'elbow_flexion_load',
  'elbow_extension_load',
  'ankle_load',
  'impact',
  'neck_load',
] as const;

export type StressTag = (typeof STRESS_TAGS)[number];

/** How much an exercise loads the joints it stresses. Drives the severity thresholds. */
export const LOAD_LEVELS = ['low', 'moderate', 'high'] as const;
export type LoadLevel = (typeof LOAD_LEVELS)[number];

export const MUSCLES = [
  'chest',
  'upper_back',
  'lats',
  'shoulders',
  'biceps',
  'triceps',
  'forearms',
  'core',
  'obliques',
  'lower_back',
  'glutes',
  'hip_flexors',
  'adductors',
  'quads',
  'hamstrings',
  'calves',
] as const;
export type Muscle = (typeof MUSCLES)[number];

export const isMuscle = (value: unknown): value is Muscle =>
  typeof value === 'string' && (MUSCLES as readonly string[]).includes(value);

export const MOVEMENT_PATTERNS = [
  'squat',
  'hinge',
  'lunge',
  'push_horizontal',
  'push_vertical',
  'pull_horizontal',
  'pull_vertical',
  'core_stability',
  'core_rotation',
  'carry',
  'gait',
  'conditioning',
  'balance',
  'isolation',
  'mobility',
  'stretch',
] as const;
export type MovementPattern = (typeof MOVEMENT_PATTERNS)[number];

/** How a set of the exercise is measured. */
export const MEASURES = ['reps', 'time', 'distance'] as const;
export type Measure = (typeof MEASURES)[number];
