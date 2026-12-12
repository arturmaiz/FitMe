import { dailyExpenditure, resolveBody, restingEnergy, type BodyProfile } from './energy.ts';

import type { PrimaryGoal } from '../schemas/constants.ts';
import type { NutritionDirection } from './constants.ts';
import type { MacroTotals } from './nutrients.ts';

/** Absolute daily minimums: no target, computed or typed in, goes below these. */
export const CALORIE_MINIMUM = { female: 1200, male: 1500, other: 1350 } as const;
/** The deepest deficit allowed, as a share of estimated expenditure. */
export const MAX_DEFICIT_SHARE = 0.25;
/** Weekly weight change caps and defaults, as a share of body weight. */
export const PACE_LIMITS = {
  lose: { default: 0.005, max: 0.01 },
  gain: { default: 0.0025, max: 0.005 },
} as const;
/** Energy in one kg of body-weight change, roughly. */
const KCAL_PER_KG = 7700;
/** Protein per kg of body weight, by training goal. */
const PROTEIN_PER_KG: Readonly<Record<PrimaryGoal, number>> = {
  muscle_gain: 1.8,
  fat_loss: 2.0,
  endurance: 1.4,
  flexibility: 1.2,
  general_fitness: 1.4,
};
const PROTEIN_BOUNDS_PER_KG = { min: 0.8, max: 3 } as const;
const FAT_SHARE = 0.27;
const FAT_MIN_PER_KG = 0.6;
const CARBS_MIN_G = 50;
/** Training days get this much more carbohydrate; rest days give it back over the week. */
export const TRAINING_DAY_CARB_SHIFT = 0.15;

export const directionForGoal = (goal: PrimaryGoal | null): NutritionDirection => {
  if (goal === 'fat_loss') return 'lose';
  if (goal === 'muscle_gain') return 'gain';
  return 'maintain';
};

/** The trainee's own numbers. Each one replaces the computed value, within the safe bounds. */
export interface TargetOverrides {
  kcal: number | null;
  protein_g: number | null;
  carbs_g: number | null;
  fat_g: number | null;
}

export interface TargetInput {
  profile: BodyProfile;
  goal: PrimaryGoal | null;
  trainingDaysPerWeek: number;
  minutesPerSession: number;
  currentYear: number;
  /** Overrides the goal's direction. */
  direction?: NutritionDirection | null;
  /** Weekly change in kg the trainee asked for; capped to the safe pace. */
  paceKgPerWeek?: number | null;
  overrides?: TargetOverrides | null;
}

/** Why a number differs from what was asked; the UI explains each in plain words. */
export type TargetAdjustment = 'pace_capped' | 'floor_applied' | 'override_raised' | 'estimated';

export interface NutritionTargets extends MacroTotals {
  restingKcal: number;
  expenditureKcal: number;
  /** The lowest calorie target allowed for this trainee. */
  floorKcal: number;
  direction: NutritionDirection;
  /** Weekly change in kg the target aims for (negative when losing). */
  paceKgPerWeek: number;
  waterMl: number;
  adjustments: TargetAdjustment[];
}

const round10 = (value: number): number => Math.round(value / 10) * 10;
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

const resolvePace = (
  direction: NutritionDirection,
  weightKg: number,
  asked: number | null | undefined,
  adjustments: TargetAdjustment[],
): number => {
  if (direction === 'maintain') return 0;
  const limits = PACE_LIMITS[direction];
  const max = weightKg * limits.max;
  const wanted =
    asked === null || asked === undefined ? weightKg * limits.default : Math.abs(asked);
  if (wanted > max) adjustments.push('pace_capped');
  const pace = Math.round(Math.min(wanted, max) * 100) / 100;
  return direction === 'lose' ? -pace : pace;
};

/**
 * Daily calorie and macro targets from the profile and the goal. Guardrails: the calorie target
 * never goes below the absolute minimum or more than 25% under expenditure, weight loss is capped
 * at 1% of body weight a week, protein is set per kg and fat never drops below 0.6 g/kg.
 */
export const computeTargets = (input: TargetInput): NutritionTargets => {
  const adjustments: TargetAdjustment[] = [];
  const body = resolveBody(input.profile, input.currentYear);
  if (body.isEstimated) adjustments.push('estimated');
  const resting = restingEnergy(body);
  const expenditure = dailyExpenditure(body, input.trainingDaysPerWeek, input.minutesPerSession);
  const direction = input.direction ?? directionForGoal(input.goal);
  const pace = resolvePace(direction, body.weightKg, input.paceKgPerWeek, adjustments);

  const absolute =
    CALORIE_MINIMUM[body.sex === 'female' || body.sex === 'male' ? body.sex : 'other'];
  const floor = round10(Math.max(absolute, expenditure * (1 - MAX_DEFICIT_SHARE)));
  let kcal = round10(expenditure + (pace * KCAL_PER_KG) / 7);
  if (kcal < floor) {
    kcal = floor;
    adjustments.push('floor_applied');
  }
  const overrides = input.overrides;
  if (overrides?.kcal !== null && overrides?.kcal !== undefined) {
    if (overrides.kcal < floor) adjustments.push('override_raised');
    kcal = round10(Math.max(overrides.kcal, floor));
  }

  const proteinRate = PROTEIN_PER_KG[input.goal ?? 'general_fitness'];
  const proteinBounds = {
    min: body.weightKg * PROTEIN_BOUNDS_PER_KG.min,
    max: body.weightKg * PROTEIN_BOUNDS_PER_KG.max,
  };
  const protein = Math.round(
    clamp(
      overrides?.protein_g ?? body.weightKg * proteinRate,
      proteinBounds.min,
      proteinBounds.max,
    ),
  );
  const fatMin = body.weightKg * FAT_MIN_PER_KG;
  const fat = Math.round(Math.max(overrides?.fat_g ?? (kcal * FAT_SHARE) / 9, fatMin));
  const carbs = Math.round(
    Math.max(overrides?.carbs_g ?? (kcal - protein * 4 - fat * 9) / 4, CARBS_MIN_G),
  );

  return {
    kcal,
    protein_g: protein,
    carbs_g: carbs,
    fat_g: fat,
    restingKcal: resting,
    expenditureKcal: expenditure,
    floorKcal: floor,
    direction,
    paceKgPerWeek: pace,
    waterMl: round10(Math.max(body.weightKg * 35, 1500)),
    adjustments,
  };
};

export type DayKind = 'training' | 'rest';

/**
 * Splits the weekly carbohydrate so training days get more and rest days less, keeping the weekly
 * total the same. The rest-day calories never drop below the floor.
 */
export const targetsForDay = (
  targets: NutritionTargets,
  kind: DayKind,
  trainingDaysPerWeek: number,
): NutritionTargets => {
  const trainingDays = clamp(Math.round(trainingDaysPerWeek), 0, 7);
  if (trainingDays === 0 || trainingDays === 7) return targets;
  const restDays = 7 - trainingDays;
  const maxRestCut = Math.max((targets.kcal - targets.floorKcal) / 4, 0);
  const extra = Math.min(
    targets.carbs_g * TRAINING_DAY_CARB_SHIFT,
    (maxRestCut * restDays) / trainingDays,
  );
  const delta = kind === 'training' ? extra : -(extra * trainingDays) / restDays;
  const carbs = Math.round(targets.carbs_g + delta);
  return {
    ...targets,
    carbs_g: carbs,
    kcal: round10(targets.kcal + (carbs - targets.carbs_g) * 4),
  };
};
