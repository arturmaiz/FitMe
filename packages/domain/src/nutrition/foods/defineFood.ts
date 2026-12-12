import type { FoodCategory, FoodUnit } from '../constants.ts';
import type { Nutrients } from '../nutrients.ts';

/** A food in the generic catalog. Nutrients are per 100 g (or 100 ml for liquids). */
export interface Food {
  /** Stable ID; never renamed or deleted, because logs reference it. */
  id: string;
  name: string;
  category: FoodCategory;
  unit: FoodUnit;
  per100: Nutrients;
  /** A typical portion in grams (or ml), offered as a one-tap amount. */
  servingG: number | null;
}

/** kcal, protein, carbs, fat, fiber, sugar (g) and sodium (mg), per 100 g. */
type NutrientRow = readonly [number, number, number, number, number, number, number];

/**
 * Compact catalog entry. Values are typical generic figures (rounded from public food-composition
 * tables); branded products come from barcode lookups instead.
 */
export const food = (
  id: string,
  name: string,
  category: FoodCategory,
  [kcal, protein, carbs, fat, fiber, sugar, sodium]: NutrientRow,
  servingG: number | null = null,
  unit: FoodUnit = 'g',
): Food => ({
  id,
  name,
  category,
  unit,
  servingG,
  per100: {
    kcal,
    protein_g: protein,
    carbs_g: carbs,
    fat_g: fat,
    fiber_g: fiber,
    sugar_g: sugar,
    sodium_mg: sodium,
  },
});
