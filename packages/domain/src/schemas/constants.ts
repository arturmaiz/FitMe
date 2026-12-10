/** Option lists shared by the UI, the database check constraints and the Edge Functions. */
export const SEXES = ['female', 'male', 'other', 'prefer_not_to_say'] as const;
export const EXPERIENCE_LEVELS = ['beginner', 'intermediate', 'advanced'] as const;
export const UNIT_SYSTEMS = ['metric', 'imperial'] as const;

export const BODY_REGIONS = [
  'shoulder',
  'knee',
  'lower_back',
  'hip',
  'wrist',
  'ankle',
  'neck',
  'elbow',
] as const;
export const BODY_SIDES = ['left', 'right', 'both'] as const;
export const CONDITION_TYPES = [
  'acute_injury',
  'chronic_pain',
  'post_surgery',
  'mobility_limit',
  'other',
] as const;
export const SEVERITIES = [1, 2, 3] as const;

export const PRIMARY_GOALS = [
  'muscle_gain',
  'fat_loss',
  'endurance',
  'flexibility',
  'general_fitness',
] as const;
export const EQUIPMENT = [
  'none',
  'dumbbells',
  'barbell',
  'kettlebell',
  'bands',
  'bench',
  'pull_up_bar',
  'mat',
  'machines',
] as const;
export const ACTIVITIES = ['strength', 'running', 'yoga', 'pilates', 'hiit', 'mobility'] as const;

export type Sex = (typeof SEXES)[number];
export type ExperienceLevel = (typeof EXPERIENCE_LEVELS)[number];
export type UnitSystem = (typeof UNIT_SYSTEMS)[number];
export type BodyRegion = (typeof BODY_REGIONS)[number];
export type BodySide = (typeof BODY_SIDES)[number];
export type ConditionType = (typeof CONDITION_TYPES)[number];
export type Severity = (typeof SEVERITIES)[number];
export type PrimaryGoal = (typeof PRIMARY_GOALS)[number];
export type Equipment = (typeof EQUIPMENT)[number];
export type Activity = (typeof ACTIVITIES)[number];

/** Narrows a stored string (the DB column type) to one of `options`, or null if it is not one. */
export const pickOption = <T extends string | number>(
  options: readonly T[],
  value: string | number | null | undefined,
): T | null => options.find((option) => option === value) ?? null;
