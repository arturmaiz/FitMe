import type { MacroTotals } from './nutrients.ts';

/** One day of intake with the target that applied to it. */
export interface IntakeDay extends MacroTotals {
  day: string;
  /** False when nothing was logged; such days are left out of averages. */
  hasLogs: boolean;
  target: MacroTotals;
}

export interface IntakeSummary {
  loggedDays: number;
  /** Averages over the days with logs, rounded. Zero when nothing was logged. */
  average: MacroTotals;
  /** Logged days whose calories landed within ±10% of the target. */
  onTargetDays: number;
  /** Logged days that reached at least 90% of the protein target. */
  proteinDays: number;
  /** Average share of the calorie target eaten, 0–2 (1 = on target), or null with no logs. */
  calorieRatio: number | null;
}

/** Calories within this share of the target count as "on target". */
export const ON_TARGET_TOLERANCE = 0.1;
/** Protein at or above this share of the target counts as a protein day. */
export const PROTEIN_DAY_SHARE = 0.9;

const average = (values: readonly number[]): number =>
  values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length;

/**
 * Averages and adherence over a run of days (a week on the Nutrition page, the last 7 days in the
 * coach's snapshot). Neutral by design: it counts, it does not judge.
 */
export const summarizeIntake = (days: readonly IntakeDay[]): IntakeSummary => {
  const logged = days.filter((day) => day.hasLogs);
  const ratios = logged.flatMap((day) => (day.target.kcal > 0 ? [day.kcal / day.target.kcal] : []));
  return {
    loggedDays: logged.length,
    average: {
      kcal: Math.round(average(logged.map((day) => day.kcal))),
      protein_g: Math.round(average(logged.map((day) => day.protein_g))),
      carbs_g: Math.round(average(logged.map((day) => day.carbs_g))),
      fat_g: Math.round(average(logged.map((day) => day.fat_g))),
    },
    onTargetDays: logged.filter(
      (day) =>
        day.target.kcal > 0 && Math.abs(day.kcal / day.target.kcal - 1) <= ON_TARGET_TOLERANCE,
    ).length,
    proteinDays: logged.filter(
      (day) =>
        day.target.protein_g > 0 && day.protein_g >= day.target.protein_g * PROTEIN_DAY_SHARE,
    ).length,
    calorieRatio: ratios.length === 0 ? null : Math.round(average(ratios) * 100) / 100,
  };
};
