import type { Activity, PrimaryGoal } from '../../schemas/constants.ts';

/** How much each activity serves a goal; the week is shared out in these proportions. */
export const GOAL_ACTIVITY_WEIGHT: Readonly<
  Record<PrimaryGoal, Readonly<Record<Activity, number>>>
> = {
  muscle_gain: { strength: 4, hiit: 1, running: 1, yoga: 1, pilates: 1, mobility: 1 },
  fat_loss: { strength: 2, hiit: 2, running: 2, yoga: 1, pilates: 1, mobility: 0.5 },
  endurance: { running: 3, hiit: 2, strength: 1.5, yoga: 1, pilates: 1, mobility: 0.5 },
  flexibility: { yoga: 3, mobility: 3, pilates: 2, strength: 1, running: 0.5, hiit: 0.5 },
  general_fitness: { strength: 2, running: 1, hiit: 1, yoga: 1, pilates: 1, mobility: 1 },
};

/** Weekdays (1 = Monday) for each number of sessions, spread to leave recovery between them. */
export const TRAINING_DAYS: Readonly<Record<number, readonly number[]>> = {
  1: [3],
  2: [2, 5],
  3: [1, 3, 5],
  4: [1, 2, 4, 5],
  5: [1, 2, 3, 5, 6],
  6: [1, 2, 3, 4, 5, 6],
};

/** Exercise preferences for the non-strength sessions, best first. */
export interface FlowTemplate {
  title: string;
  warmup: readonly string[];
  main: readonly string[];
  cooldown: readonly string[];
  /** Per-item dose of the main block. */
  dose: { sets: number; reps: number; seconds: number; rest: number; rpe: number };
  /** Main items always included before the time budget decides. */
  minMain: number;
}

export const FLOW_TEMPLATES: Readonly<
  Record<'hiit' | 'yoga' | 'pilates' | 'mobility', FlowTemplate>
> = {
  hiit: {
    title: 'HIIT circuit',
    warmup: ['arm_circles', 'step_jack', 'ankle_rocks'],
    main: [
      'jumping_jack',
      'bodyweight_squat',
      'mountain_climber',
      'glute_bridge',
      'high_knees',
      'dead_bug',
      'step_jack',
      'push_up',
      'reverse_lunge',
      'squat_jump',
      'burpee',
      'plank',
    ],
    cooldown: ['hamstring_stretch', 'childs_pose', 'hip_flexor_stretch'],
    dose: { sets: 3, reps: 12, seconds: 30, rest: 20, rpe: 8 },
    minMain: 4,
  },
  yoga: {
    title: 'Yoga flow',
    warmup: ['cat_cow', 'arm_circles'],
    main: [
      'sun_salutation',
      'downward_dog',
      'warrior_two',
      'tree_pose',
      'cobra',
      'pigeon_pose',
      'hip_flexor_stretch',
      'open_book',
    ],
    cooldown: ['childs_pose', 'hamstring_stretch'],
    dose: { sets: 2, reps: 6, seconds: 45, rest: 10, rpe: 4 },
    minMain: 3,
  },
  pilates: {
    title: 'Pilates core',
    warmup: ['cat_cow', 'arm_circles'],
    main: [
      'pilates_hundred',
      'dead_bug',
      'pilates_roll_up',
      'glute_bridge',
      'side_leg_lift',
      'pilates_swimming',
      'bird_dog',
      'side_plank',
      'plank',
    ],
    cooldown: ['childs_pose', 'hamstring_stretch'],
    dose: { sets: 2, reps: 10, seconds: 40, rest: 20, rpe: 6 },
    minMain: 3,
  },
  mobility: {
    title: 'Mobility',
    warmup: ['arm_circles', 'cat_cow'],
    main: [
      'worlds_greatest_stretch',
      'open_book',
      'ankle_rocks',
      'hip_flexor_stretch',
      'downward_dog',
      'chin_tucks',
      'hamstring_stretch',
      'glute_bridge',
    ],
    cooldown: ['childs_pose', 'hamstring_stretch'],
    dose: { sets: 2, reps: 10, seconds: 45, rest: 10, rpe: 3 },
    minMain: 3,
  },
};

/** Running workouts from hardest to easiest; a session takes the first one the user may do. */
export const RUN_LADDER: readonly string[] = [
  'tempo_run',
  'easy_run',
  'run_walk_intervals',
  'brisk_walk',
];

export const RUN_RPE: Readonly<Record<string, number>> = {
  tempo_run: 7,
  easy_run: 5,
  run_walk_intervals: 5,
  brisk_walk: 4,
};
