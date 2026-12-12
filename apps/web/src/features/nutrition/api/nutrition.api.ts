import { z } from 'zod';

import {
  barcodeRequestSchema,
  type FoodLogInput,
  mealItemSchema,
  type MealSlot,
  type NutritionSettingsInput,
  type RecipeInput,
  type SavedMealInput,
  type UserFoodInput,
} from '@hayde/domain';

import { unwrap } from '@shared/api/apiError';
import { invokeEdgeFunction } from '@shared/api/edgeFunctions';
import { supabase } from '@shared/api/supabaseClient';

import type {
  FoodLog,
  FoodOption,
  NutritionSettings,
  SavedMeal,
  TrendDay,
} from '../model/nutrition.types';

const unitOf = (unit: string): 'g' | 'ml' => (unit === 'ml' ? 'ml' : 'g');

const toOption = <T extends { kind: string; unit: string }>(row: T): T & FoodOption =>
  ({ ...row, kind: row.kind === 'user_food' ? 'user_food' : 'food', unit: unitOf(row.unit) }) as T &
    FoodOption;

const userId = async (): Promise<string> => {
  const { data } = await supabase.auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new Error('Not signed in');
  return id;
};

export const fetchNutritionSettings = async (): Promise<NutritionSettings | null> =>
  unwrap(await supabase.from('nutrition_settings').select('*').maybeSingle());

export const saveNutritionSettings = async (
  changes: Partial<NutritionSettingsInput>,
): Promise<NutritionSettings> =>
  unwrap(
    await supabase
      .from('nutrition_settings')
      .upsert({ user_id: await userId(), ...changes })
      .select('*')
      .single(),
  );

export const fetchFoodLogs = async (day: string): Promise<FoodLog[]> =>
  unwrap(
    await supabase
      .from('food_logs')
      .select('*')
      .eq('logged_on', day)
      .order('created_at', { ascending: true }),
  );

/** Upserts on the client-generated id, so a retried request never logs the food twice. */
export const saveFoodLog = async (input: FoodLogInput): Promise<FoodLog> =>
  unwrap(await supabase.from('food_logs').upsert(input).select('*').single());

export const updateFoodLog = async (
  id: string,
  changes: { grams?: number; meal_slot?: MealSlot },
): Promise<FoodLog> =>
  unwrap(await supabase.from('food_logs').update(changes).eq('id', id).select('*').single());

export const deleteFoodLogs = async (ids: readonly string[]): Promise<void> => {
  unwrap(await supabase.from('food_logs').delete().in('id', ids));
};

/** Puts a deleted entry back (undo). Entries whose food is gone keep their snapshot. */
export const restoreFoodLog = async (log: FoodLog): Promise<void> => {
  const { user_id: _user, created_at: _created, updated_at: _updated, ...row } = log;
  unwrap(await supabase.from('food_logs').upsert(row));
};

export const copyFoodLogs = async (
  from: string,
  to: string,
  slot: MealSlot | null,
): Promise<string[]> =>
  unwrap(await supabase.rpc('copy_food_logs', { p_from: from, p_to: to, p_slot: slot }));

export const searchFoods = async (query: string): Promise<FoodOption[]> =>
  unwrap(await supabase.rpc('search_foods', { p_query: query, p_limit: 30 })).map(toOption);

export const fetchRecentFoods = async (): Promise<FoodOption[]> =>
  unwrap(await supabase.rpc('recent_foods', { p_limit: 20 })).map(toOption);

export const fetchFavoriteFoods = async (): Promise<FoodOption[]> =>
  unwrap(await supabase.rpc('favorite_foods')).map(toOption);

export const setFavorite = async (food: FoodOption, isFavorite: boolean): Promise<void> => {
  const column = food.kind === 'food' ? 'food_id' : 'user_food_id';
  if (isFavorite) {
    unwrap(await supabase.from('food_favorites').insert({ [column]: food.id }));
  } else {
    unwrap(await supabase.from('food_favorites').delete().eq(column, food.id));
  }
};

export const fetchUserFoods = async (): Promise<FoodOption[]> =>
  unwrap(
    await supabase
      .from('user_foods')
      .select('id, name, brand, unit, kcal, protein_g, carbs_g, fat_g, serving_g, is_recipe')
      .order('updated_at', { ascending: false })
      .limit(100),
  ).map((row) => toOption({ ...row, kind: 'user_food' }));

const USER_FOOD_COLUMNS =
  'id, name, brand, unit, kcal, protein_g, carbs_g, fat_g, serving_g, is_recipe';

export const createUserFood = async (input: UserFoodInput): Promise<FoodOption> =>
  toOption({
    ...unwrap(await supabase.from('user_foods').insert(input).select(USER_FOOD_COLUMNS).single()),
    kind: 'user_food',
  });

/** A recipe's nutrients are computed by the database from its ingredients. */
export const createRecipe = async (input: RecipeInput): Promise<FoodOption> =>
  toOption({
    ...unwrap(
      await supabase
        .from('user_foods')
        .insert({
          name: input.name,
          kcal: 0,
          is_recipe: true,
          serving_g: input.serving_g,
          recipe: { items: input.items, cooked_weight_g: input.cooked_weight_g },
        })
        .select(USER_FOOD_COLUMNS)
        .single(),
    ),
    kind: 'user_food',
  });

export const fetchSavedMeals = async (): Promise<SavedMeal[]> =>
  unwrap(await supabase.from('meals').select('id, name, items').order('name')).map((meal) => ({
    ...meal,
    items: z.array(mealItemSchema).catch([]).parse(meal.items),
  }));

export const createSavedMeal = async (input: SavedMealInput): Promise<void> => {
  unwrap(await supabase.from('meals').insert(input));
};

export const deleteSavedMeal = async (id: string): Promise<void> => {
  unwrap(await supabase.from('meals').delete().eq('id', id));
};

/** Logs every item of a saved meal in one request, so it lands whole or not at all. */
export const logSavedMeal = async (
  meal: SavedMeal,
  day: string,
  slot: MealSlot,
): Promise<string[]> => {
  const rows = meal.items.map((item) => ({
    id: crypto.randomUUID(),
    logged_on: day,
    meal_slot: slot,
    food_id: item.food_id,
    user_food_id: item.user_food_id,
    grams: item.grams,
  }));
  unwrap(await supabase.from('food_logs').insert(rows));
  return rows.map((row) => row.id);
};

export const fetchWater = async (day: string): Promise<number> =>
  unwrap(await supabase.from('water_logs').select('ml').eq('logged_on', day).maybeSingle())?.ml ??
  0;

export const saveWater = async (day: string, ml: number): Promise<void> => {
  unwrap(await supabase.from('water_logs').upsert({ user_id: await userId(), logged_on: day, ml }));
};

export const fetchTrends = async (days: number): Promise<TrendDay[]> =>
  unwrap(await supabase.rpc('nutrition_trends', { p_days: days }));

const barcodeResponseSchema = z.object({
  food: z.object({
    id: z.string(),
    name: z.string(),
    brand: z.string().nullable(),
    unit: z.enum(['g', 'ml']),
    kcal: z.number(),
    protein_g: z.number(),
    carbs_g: z.number(),
    fat_g: z.number(),
    serving_g: z.number().nullable(),
  }),
});

/** Looks a barcode up through the `food-barcode` function (premium). */
export const lookupBarcode = async (barcode: string): Promise<FoodOption> => {
  const body = barcodeRequestSchema.parse({ barcode });
  const { food } = barcodeResponseSchema.parse(await invokeEdgeFunction('food-barcode', body));
  return { ...food, kind: 'food', is_recipe: false };
};
