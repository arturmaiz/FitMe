import { z } from 'zod';

import { logger } from '../_shared/logging/logger.ts';

import type { BarcodeFood } from './schema.ts';

/** A product as the cache stores it: per-100 g nutrients plus the optional ones. */
export interface ProductData extends Omit<BarcodeFood, 'id'> {
  fiber_g: number | null;
  sugar_g: number | null;
  sodium_mg: number | null;
}

const number = z.preprocess(
  (value) => (typeof value === 'string' && value.trim() !== '' ? Number(value) : value),
  z.number().finite().nonnegative(),
);

const responseSchema = z.object({
  status: z.number(),
  product: z
    .object({
      product_name: z.string().optional(),
      brands: z.string().optional(),
      serving_quantity: number.optional(),
      product_quantity_unit: z.string().optional(),
      nutriments: z
        .object({
          'energy-kcal_100g': number.optional(),
          energy_100g: number.optional(),
          proteins_100g: number.optional(),
          carbohydrates_100g: number.optional(),
          fat_100g: number.optional(),
          fiber_100g: number.optional(),
          sugars_100g: number.optional(),
          sodium_100g: number.optional(),
        })
        .partial()
        .optional(),
    })
    .optional(),
});

const ENDPOINT = 'https://world.openfoodfacts.org/api/v2/product';
const FIELDS = 'product_name,brands,nutriments,serving_quantity,product_quantity_unit';
const TIMEOUT_MS = 8000;

const round1 = (value: number) => Math.round(value * 10) / 10;
const per100 = (value: number | undefined, max: number): number | null =>
  value === undefined || value > max ? null : round1(value);

/**
 * Fetches a product from Open Food Facts. Resolves null when the product is unknown or lacks the
 * basic nutrients; the label text is cut to the database's limits and never trusted further.
 */
export const fetchOpenFoodFactsProduct = async (barcode: string): Promise<ProductData | null> => {
  const response = await fetch(`${ENDPOINT}/${barcode}.json?fields=${FIELDS}`, {
    headers: { 'User-Agent': 'Hayde/1.0 (training app; barcode lookup)' },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`open_food_facts_${String(response.status)}`);
  const parsed = responseSchema.safeParse(await response.json());
  if (!parsed.success) {
    logger.warn('food_barcode.unreadable_product', { barcode });
    return null;
  }
  const product = parsed.data.product;
  const nutriments = product?.nutriments ?? {};
  const kcalFromKj =
    nutriments.energy_100g === undefined ? undefined : nutriments.energy_100g / 4.184;
  const kcal = per100(nutriments['energy-kcal_100g'] ?? kcalFromKj, 900);
  const protein = per100(nutriments.proteins_100g, 100);
  const carbs = per100(nutriments.carbohydrates_100g, 100);
  const fat = per100(nutriments.fat_100g, 100);
  const name = product?.product_name?.trim().slice(0, 160);
  if (parsed.data.status !== 1 || !name || kcal === null || protein === null) return null;
  if (carbs === null || fat === null) return null;

  const sodium = per100(nutriments.sodium_100g, 40);
  const serving = product?.serving_quantity;
  return {
    name,
    brand: product?.brands?.split(',')[0]?.trim().slice(0, 120) || null,
    unit: product?.product_quantity_unit === 'ml' ? 'ml' : 'g',
    kcal,
    protein_g: protein,
    carbs_g: carbs,
    fat_g: fat,
    fiber_g: per100(nutriments.fiber_100g, 100),
    sugar_g: per100(nutriments.sugars_100g, 100),
    sodium_mg: sodium === null ? null : round1(sodium * 1000),
    serving_g: serving !== undefined && serving > 0 && serving <= 3000 ? round1(serving) : null,
  };
};
