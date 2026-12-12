import { hasFeature, isTier } from '@hayde/domain';

import { HttpError } from '../_shared/http/errors.ts';
import { logger } from '../_shared/logging/logger.ts';

import type { ProductData } from './openFoodFacts.ts';
import type { BarcodeRepository } from './repository.ts';
import type { BarcodeFood } from './schema.ts';

const DAY_MS = 86_400_000;
/** Lookups a user may make in any rolling 24 hours; abuse protection for the outside API. */
export const BARCODE_LOOKUPS_PER_DAY = 100;
/** A cached product is fetched again after this long, so label changes reach the app. */
const CACHE_TTL_DAYS = 60;

export interface BarcodeServiceDeps {
  repository: BarcodeRepository;
  fetchProduct: (barcode: string) => Promise<ProductData | null>;
  now: () => Date;
}

export const createBarcodeService = ({ repository, fetchProduct, now }: BarcodeServiceDeps) => ({
  /** The cached product, or a fresh one from Open Food Facts. 404 when nobody knows it. */
  lookup: async (barcode: string): Promise<BarcodeFood> => {
    const tier = await repository.getTier();
    if (!isTier(tier) || !hasFeature(tier, 'nutrition_advanced')) {
      throw new HttpError(403, 'premium_required');
    }
    const since = new Date(now().getTime() - DAY_MS);
    if ((await repository.countLookupsSince(since)) >= BARCODE_LOOKUPS_PER_DAY) {
      throw new HttpError(429, 'rate_limited');
    }

    const cached = await repository.findCached(
      barcode,
      new Date(now().getTime() - CACHE_TTL_DAYS * DAY_MS),
    );
    if (cached) {
      await repository.logLookup(barcode, true);
      return cached;
    }

    let product: ProductData | null;
    try {
      product = await fetchProduct(barcode);
    } catch (error) {
      logger.warn('food_barcode.fetch_failed', { error });
      throw new HttpError(502, 'lookup_unavailable');
    }
    await repository.logLookup(barcode, product !== null);
    if (!product) throw new HttpError(404, 'not_found');
    return repository.cache(barcode, product);
  },
});
