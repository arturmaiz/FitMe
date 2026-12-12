/** Nutrients per 100 g (or 100 ml). Fiber, sugar and sodium are optional on food labels. */
export interface Nutrients {
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  fiber_g: number | null;
  sugar_g: number | null;
  sodium_mg: number | null;
}

/** The four numbers every view shows. */
export type MacroTotals = Pick<Nutrients, 'kcal' | 'protein_g' | 'carbs_g' | 'fat_g'>;

export const ZERO_TOTALS: MacroTotals = { kcal: 0, protein_g: 0, carbs_g: 0, fat_g: 0 };

const round1 = (value: number): number => Math.round(value * 10) / 10;

const scaleOptional = (value: number | null, factor: number): number | null =>
  value === null ? null : round1(value * factor);

/** The nutrients in `grams` of a food given per 100 g. Mirrors `private.food_log_nutrients`. */
export const scaleNutrients = (per100: Nutrients, grams: number): Nutrients => {
  const factor = grams / 100;
  return {
    kcal: Math.round(per100.kcal * factor),
    protein_g: round1(per100.protein_g * factor),
    carbs_g: round1(per100.carbs_g * factor),
    fat_g: round1(per100.fat_g * factor),
    fiber_g: scaleOptional(per100.fiber_g, factor),
    sugar_g: scaleOptional(per100.sugar_g, factor),
    sodium_mg: scaleOptional(per100.sodium_mg, factor),
  };
};

/** Adds up entries for a meal, a day or a week. */
export const sumMacros = (entries: readonly MacroTotals[]): MacroTotals =>
  entries.reduce<MacroTotals>(
    (total, entry) => ({
      kcal: total.kcal + entry.kcal,
      protein_g: round1(total.protein_g + entry.protein_g),
      carbs_g: round1(total.carbs_g + entry.carbs_g),
      fat_g: round1(total.fat_g + entry.fat_g),
    }),
    ZERO_TOTALS,
  );

/** Energy from the macros alone (4 / 4 / 9 kcal per gram), used to check label data. */
export const kcalFromMacros = (macros: Pick<Nutrients, 'protein_g' | 'carbs_g' | 'fat_g'>) =>
  Math.round(macros.protein_g * 4 + macros.carbs_g * 4 + macros.fat_g * 9);

export interface RecipeIngredient {
  per100: Nutrients;
  grams: number;
}

const sumOptional = (values: readonly (number | null)[]): number | null =>
  values.some((value) => value === null)
    ? null
    : values.reduce<number>((total, value) => total + (value ?? 0), 0);

/**
 * Per-100 g nutrients of a recipe from its ingredients. `cookedWeightG` accounts for water lost
 * or gained in cooking; without it the raw weight is used.
 */
export const recipePer100g = (
  ingredients: readonly RecipeIngredient[],
  cookedWeightG?: number | null,
): Nutrients | null => {
  const rawWeight = ingredients.reduce((total, item) => total + item.grams, 0);
  const weight = cookedWeightG ?? rawWeight;
  if (ingredients.length === 0 || weight <= 0) return null;
  const parts = ingredients.map((item) => scaleNutrients(item.per100, item.grams));
  const factor = 100 / weight;
  const total = (pick: (part: Nutrients) => number) =>
    parts.reduce((sum, part) => sum + pick(part), 0) * factor;
  const optional = (pick: (part: Nutrients) => number | null) => {
    const sum = sumOptional(parts.map(pick));
    return sum === null ? null : round1(sum * factor);
  };
  return {
    kcal: Math.round(total((part) => part.kcal)),
    protein_g: round1(total((part) => part.protein_g)),
    carbs_g: round1(total((part) => part.carbs_g)),
    fat_g: round1(total((part) => part.fat_g)),
    fiber_g: optional((part) => part.fiber_g),
    sugar_g: optional((part) => part.sugar_g),
    sodium_mg: optional((part) => part.sodium_mg),
  };
};
