import type { MealItem, MealSlot } from '@hayde/domain';

import type { TableRow } from '@shared/types/db';

export type FoodLog = TableRow<'food_logs'>;
export type NutritionSettings = TableRow<'nutrition_settings'>;

/** A food the trainee can log: a catalog food or one of their own, per 100 g. */
export interface FoodOption {
  kind: 'food' | 'user_food';
  id: string;
  name: string;
  brand: string | null;
  unit: 'g' | 'ml';
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  serving_g: number | null;
  is_recipe: boolean;
  /** The amount used last time, for recents. */
  last_grams?: number;
}

export interface SavedMeal {
  id: string;
  name: string;
  items: MealItem[];
}

/** A food log as the day view shows it: saved, or still waiting in the offline queue. */
export interface DayEntry extends FoodLog {
  isPending: boolean;
}

export type EntriesBySlot = Record<MealSlot, DayEntry[]>;

/** One day of the weekly view. */
export interface TrendDay {
  day: string;
  kcal: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  entries: number;
  water_ml: number;
  weight_kg: number | null;
  trained: boolean;
}
