import type { FoodLogOutboxEntry } from '../../api/foodLogOutbox';
import type { FoodOption } from '../../model/nutrition.types';

/** Where a picked food goes: into the log, or into the recipe being built. */
export type Purpose = 'log' | 'ingredient';

export type SheetView =
  | { name: 'browse'; purpose: Purpose }
  | { name: 'amount'; purpose: Purpose; food: FoodOption }
  | { name: 'custom'; purpose: Purpose; initialName: string }
  | { name: 'scan'; purpose: Purpose }
  | { name: 'recipe' };

export const ROOT_VIEW: SheetView = { name: 'browse', purpose: 'log' };

/** The view the back button leads to. */
export const parentView = (view: SheetView): SheetView => {
  if (view.name === 'recipe') return ROOT_VIEW;
  if (view.name === 'browse') return view.purpose === 'ingredient' ? { name: 'recipe' } : ROOT_VIEW;
  return { name: 'browse', purpose: view.purpose };
};

export const snapshotOf = (food: FoodOption, grams: number): FoodLogOutboxEntry['snapshot'] => {
  const factor = grams / 100;
  return {
    food_name: food.name,
    unit: food.unit,
    kcal: Math.round(food.kcal * factor),
    protein_g: Math.round(food.protein_g * factor * 10) / 10,
    carbs_g: Math.round(food.carbs_g * factor * 10) / 10,
    fat_g: Math.round(food.fat_g * factor * 10) / 10,
  };
};
