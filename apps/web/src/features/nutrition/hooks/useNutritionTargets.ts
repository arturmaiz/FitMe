import {
  computeTargets,
  hasFeature,
  NUTRITION_DIRECTIONS,
  type NutritionTargets,
  pickOption,
  PRIMARY_GOALS,
  SEXES,
  targetsForDay,
} from '@hayde/domain';

import { useTier } from '@features/billing';
import { useGoals } from '@features/goals';
import { useActivePlan } from '@features/plan';
import { useProfile } from '@features/profile';
import { parseIsoDate } from '@shared/utils/format/date';

import { useNutritionSettings } from '../api/nutrition.queries';
import { isoWeekday } from '../utils/nutritionDates';

/**
 * The targets that apply on `day`, computed in the browser by the same domain code the coach
 * uses. Training-day carbs apply only when the plan has a session that weekday and the trainee
 * has the premium feature (the database refuses to store the setting otherwise).
 */
export const useNutritionTargets = (day: string) => {
  const profile = useProfile();
  const goals = useGoals();
  const plan = useActivePlan();
  const tier = useTier();
  const settings = useNutritionSettings();

  const isPremium = tier.data !== undefined && hasFeature(tier.data, 'nutrition_advanced');
  if (!profile.data || !settings.isSuccess) {
    return {
      targets: null,
      base: null,
      isTrainingDay: false,
      isPremium,
      isShifted: false,
      targetFor: (): NutritionTargets | null => null,
    };
  }

  const goal = goals.data?.find((candidate) => candidate.is_active);
  const stored = settings.data;
  const trainingDays = plan.data?.sessions.length ?? goal?.days_per_week ?? 0;
  const base = computeTargets({
    profile: {
      sex: pickOption(SEXES, profile.data.sex),
      birthYear: profile.data.birth_year,
      heightCm: profile.data.height_cm,
      weightKg: profile.data.weight_kg,
    },
    goal: pickOption(PRIMARY_GOALS, goal?.primary_goal),
    trainingDaysPerWeek: trainingDays,
    minutesPerSession: goal?.minutes_per_session ?? 0,
    currentYear: parseIsoDate(day).getFullYear(),
    direction: pickOption(NUTRITION_DIRECTIONS, stored?.direction),
    paceKgPerWeek: stored?.pace_kg_per_week ?? null,
    overrides: {
      kcal: stored?.kcal_override ?? null,
      protein_g: stored?.protein_override_g ?? null,
      carbs_g: stored?.carbs_override_g ?? null,
      fat_g: stored?.fat_override_g ?? null,
    },
  });
  const trainingWeekdays = new Set(plan.data?.sessions.map((session) => session.day_of_week));
  const isShifted = isPremium && stored?.training_day_carbs === true;
  /** The target for any date, for the weekly view. */
  const targetFor = (date: string): NutritionTargets | null =>
    isShifted
      ? targetsForDay(
          base,
          trainingWeekdays.has(isoWeekday(date)) ? 'training' : 'rest',
          trainingDays,
        )
      : base;
  return {
    targets: targetFor(day),
    base,
    isTrainingDay: trainingWeekdays.has(isoWeekday(day)),
    isPremium,
    isShifted,
    targetFor,
  };
};
