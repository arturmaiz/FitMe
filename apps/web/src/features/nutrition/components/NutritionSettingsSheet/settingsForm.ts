import { nutritionSettingsInputSchema, type NutritionSettingsInput } from '@hayde/domain';

import type { NutritionSettings } from '../../model/nutrition.types';

/** The settings form keeps numbers as typed text; blank means "work it out for me". */
export interface SettingsForm {
  hide_numbers: boolean;
  direction: string;
  pace_kg_per_week: string;
  kcal_override: string;
  protein_override_g: string;
  carbs_override_g: string;
  fat_override_g: string;
  training_day_carbs: boolean;
  water_goal_ml: string;
}

const text = (value: number | null | undefined) => (value == null ? '' : String(value));

export const toForm = (settings: NutritionSettings | null | undefined): SettingsForm => ({
  hide_numbers: settings?.hide_numbers ?? false,
  direction: settings?.direction ?? '',
  pace_kg_per_week: text(settings?.pace_kg_per_week),
  kcal_override: text(settings?.kcal_override),
  protein_override_g: text(settings?.protein_override_g),
  carbs_override_g: text(settings?.carbs_override_g),
  fat_override_g: text(settings?.fat_override_g),
  training_day_carbs: settings?.training_day_carbs ?? false,
  water_goal_ml: text(settings?.water_goal_ml),
});

export const parseForm = (
  form: SettingsForm,
): { ok: true; value: NutritionSettingsInput } | { ok: false; fields: string[] } => {
  const result = nutritionSettingsInputSchema.safeParse({
    ...form,
    is_enabled: true,
    direction: form.direction === '' ? null : form.direction,
  });
  if (result.success) return { ok: true, value: result.data };
  return { ok: false, fields: result.error.issues.map((issue) => String(issue.path[0])) };
};

/** The override fields, with their bounds for the hint text. */
export const OVERRIDE_FIELDS = [
  {
    name: 'kcal_override',
    label: 'nutrition.field.kcalTarget',
    min: 800,
    max: 6000,
    target: 'kcal',
  },
  {
    name: 'protein_override_g',
    label: 'nutrition.field.proteinTarget',
    min: 20,
    max: 400,
    target: 'protein_g',
  },
  {
    name: 'carbs_override_g',
    label: 'nutrition.field.carbsTarget',
    min: 0,
    max: 900,
    target: 'carbs_g',
  },
  {
    name: 'fat_override_g',
    label: 'nutrition.field.fatTarget',
    min: 10,
    max: 300,
    target: 'fat_g',
  },
] as const;
