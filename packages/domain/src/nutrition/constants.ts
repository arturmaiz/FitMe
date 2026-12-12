/**
 * Nutrition option lists, shared by the UI, the database check constraints and the Edge
 * Functions. Nutrition is opt-in: nothing here is shown until the trainee turns it on.
 */
export const MEAL_SLOTS = ['breakfast', 'lunch', 'dinner', 'snacks'] as const;
export type MealSlot = (typeof MEAL_SLOTS)[number];

/** Which way the calorie target points. Derived from the training goal unless overridden. */
export const NUTRITION_DIRECTIONS = ['lose', 'maintain', 'gain'] as const;
export type NutritionDirection = (typeof NUTRITION_DIRECTIONS)[number];

export const FOOD_CATEGORIES = [
  'fruit',
  'vegetable',
  'grain',
  'protein',
  'dairy',
  'legume',
  'nuts_seeds',
  'fat_oil',
  'snack',
  'drink',
  'condiment',
  'prepared',
] as const;
export type FoodCategory = (typeof FOOD_CATEGORIES)[number];

/** Liquids are logged in ml, everything else in grams (1 ml counts as 1 g). */
export const FOOD_UNITS = ['g', 'ml'] as const;
export type FoodUnit = (typeof FOOD_UNITS)[number];

/** Where a food row came from: the generic seed catalog or a cached Open Food Facts lookup. */
export const FOOD_SOURCES = ['generic', 'off'] as const;
export type FoodSource = (typeof FOOD_SOURCES)[number];

/** The largest single entry, in grams; anything larger is almost certainly a typo. */
export const MAX_ENTRY_GRAMS = 3000;

/** Quick-add water steps, in ml. */
export const WATER_STEP_ML = 250;
export const DEFAULT_WATER_GOAL_ML = 2000;

export const isMealSlot = (value: unknown): value is MealSlot =>
  typeof value === 'string' && (MEAL_SLOTS as readonly string[]).includes(value);

/** The meal slot that fits a local hour, so "add food" opens on the likely meal. */
export const mealSlotForHour = (hour: number): MealSlot => {
  if (hour < 10) return 'breakfast';
  if (hour < 15) return 'lunch';
  if (hour >= 17 && hour < 22) return 'dinner';
  return 'snacks';
};
