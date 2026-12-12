import { z } from 'zod';

import { barcodeFoodSchema, type BarcodeFood } from './schema.ts';

import type { ProductData } from './openFoodFacts.ts';
import type { SupabaseClient } from '@supabase/supabase-js';

const fail = (operation: string, error: { message: string } | null): never => {
  throw new Error(`${operation} failed: ${error?.message ?? 'no data'}`);
};

const FOOD_COLUMNS = 'id, name, brand, unit, kcal, protein_g, carbs_g, fat_g, serving_g';

/**
 * Data access for barcode lookups. Reads and the lookup log go through the caller's RLS-scoped
 * client; only the shared cache write uses the service role (`cache_barcode_food`, which users
 * can't call), so no user can plant numbers other users would see.
 */
export const createBarcodeRepository = (
  client: SupabaseClient,
  userId: string,
  cacheClient: SupabaseClient,
) => ({
  getTier: async (): Promise<string> => {
    const { data, error } = await client.rpc('tier_of', { p_user: userId });
    return error ? fail('getTier', error) : z.string().parse(data);
  },

  countLookupsSince: async (since: Date): Promise<number> => {
    const { count, error } = await client
      .from('barcode_lookups')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .gte('created_at', since.toISOString());
    return error ? fail('countLookupsSince', error) : (count ?? 0);
  },

  logLookup: async (barcode: string, isFound: boolean): Promise<void> => {
    const { error } = await client
      .from('barcode_lookups')
      .insert({ user_id: userId, barcode, is_found: isFound });
    if (error) fail('logLookup', error);
  },

  /** The cached product, if it was fetched after `freshSince`. */
  findCached: async (barcode: string, freshSince: Date): Promise<BarcodeFood | null> => {
    const { data, error } = await client
      .from('foods')
      .select(FOOD_COLUMNS)
      .eq('barcode', barcode)
      .gte('updated_at', freshSince.toISOString())
      .maybeSingle();
    if (error) return fail('findCached', error);
    return data === null ? null : barcodeFoodSchema.parse(data);
  },

  cache: async (barcode: string, product: ProductData): Promise<BarcodeFood> => {
    const { data, error } = await cacheClient.rpc('cache_barcode_food', {
      p_barcode: barcode,
      p_name: product.name,
      p_brand: product.brand,
      p_unit: product.unit,
      p_kcal: product.kcal,
      p_protein_g: product.protein_g,
      p_carbs_g: product.carbs_g,
      p_fat_g: product.fat_g,
      p_fiber_g: product.fiber_g,
      p_sugar_g: product.sugar_g,
      p_sodium_mg: product.sodium_mg,
      p_serving_g: product.serving_g,
    });
    if (error) return fail('cache', error);
    const { brand, unit, name, kcal, protein_g, carbs_g, fat_g, serving_g } = product;
    return {
      id: z.string().parse(data),
      name,
      brand,
      unit,
      kcal,
      protein_g,
      carbs_g,
      fat_g,
      serving_g,
    };
  },
});

export type BarcodeRepository = ReturnType<typeof createBarcodeRepository>;
