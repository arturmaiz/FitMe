import { z } from 'zod';

import { optionalDecimal, optionalInt, optionalText, requiredText } from '../schemas/fields.ts';
import { MAX_ENTRY_GRAMS, MEAL_SLOTS, NUTRITION_DIRECTIONS } from './constants.ts';

/** Exactly one of a catalog food or one of the trainee's own foods. */
const foodRef = {
  food_id: z
    .string()
    .regex(/^[a-z0-9_]{2,80}$/)
    .nullable(),
  user_food_id: z.uuid().nullable(),
};
const hasOneFood = (value: { food_id: string | null; user_food_id: string | null }) =>
  (value.food_id === null) !== (value.user_food_id === null);

const grams = z.number().min(1).max(MAX_ENTRY_GRAMS);

/** A logged food. The id is generated on the client so offline retries never duplicate it. */
export const foodLogInputSchema = z
  .object({
    id: z.uuid(),
    logged_on: z.iso.date(),
    meal_slot: z.enum(MEAL_SLOTS),
    ...foodRef,
    grams,
  })
  .refine(hasOneFood, { error: 'Pick one food' });
export type FoodLogInput = z.output<typeof foodLogInputSchema>;

const nutrientFields = {
  kcal: z.preprocess(
    (value) => (value === '' ? undefined : typeof value === 'string' ? Number(value) : value),
    z.number().min(0).max(900),
  ),
  protein_g: optionalDecimal(0, 100).transform((value) => value ?? 0),
  carbs_g: optionalDecimal(0, 100).transform((value) => value ?? 0),
  fat_g: optionalDecimal(0, 100).transform((value) => value ?? 0),
  fiber_g: optionalDecimal(0, 100),
  sugar_g: optionalDecimal(0, 100),
  sodium_mg: optionalDecimal(0, 40000),
};

/** A custom food, with nutrients per 100 g. Mirrors `public.user_foods`. */
export const userFoodInputSchema = z.object({
  name: requiredText(120),
  brand: optionalText(80),
  serving_g: optionalInt(1, MAX_ENTRY_GRAMS),
  ...nutrientFields,
});
export type UserFoodInput = z.output<typeof userFoodInputSchema>;

/** One ingredient of a recipe or a saved meal. */
export const mealItemSchema = z
  .object({ ...foodRef, grams })
  .refine(hasOneFood, { error: 'Pick one food' });
export type MealItem = z.output<typeof mealItemSchema>;

/** A saved meal ("my usual breakfast"). Premium. */
export const savedMealInputSchema = z.object({
  name: requiredText(80),
  items: z.array(mealItemSchema).min(1).max(30),
});
export type SavedMealInput = z.output<typeof savedMealInputSchema>;

/** A recipe: ingredients and the cooked weight. Stored as a user food with per-100 g values. */
export const recipeInputSchema = z.object({
  name: requiredText(120),
  items: z.array(mealItemSchema).min(1).max(40),
  cooked_weight_g: optionalInt(1, 20000),
  serving_g: optionalInt(1, MAX_ENTRY_GRAMS),
});
export type RecipeInput = z.output<typeof recipeInputSchema>;

/** The trainee's nutrition settings and target overrides. Mirrors `public.nutrition_settings`. */
export const nutritionSettingsInputSchema = z.object({
  is_enabled: z.boolean(),
  hide_numbers: z.boolean(),
  direction: z.enum(NUTRITION_DIRECTIONS).nullable(),
  pace_kg_per_week: optionalDecimal(0, 1.5),
  kcal_override: optionalInt(800, 6000),
  protein_override_g: optionalInt(20, 400),
  carbs_override_g: optionalInt(0, 900),
  fat_override_g: optionalInt(10, 300),
  training_day_carbs: z.boolean(),
  water_goal_ml: optionalInt(500, 6000),
});
export type NutritionSettingsInput = z.output<typeof nutritionSettingsInputSchema>;

/** Request body of the `food-barcode` Edge Function: an EAN-8, UPC-A, EAN-13 or GTIN-14. */
export const barcodeRequestSchema = z.object({
  barcode: z.string().regex(/^\d{8,14}$/),
});
export type BarcodeRequest = z.output<typeof barcodeRequestSchema>;
