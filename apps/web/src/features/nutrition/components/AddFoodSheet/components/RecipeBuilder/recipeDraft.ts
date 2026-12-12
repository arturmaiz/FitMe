import type { FoodOption } from '../../../../model/nutrition.types';

export interface RecipeDraft {
  name: string;
  cookedWeight: string;
  items: { food: FoodOption; grams: number }[];
}

export const EMPTY_RECIPE: RecipeDraft = { name: '', cookedWeight: '', items: [] };
