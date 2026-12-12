import { requireUser } from '../_shared/auth/requireUser.ts';
import { createAdminClient } from '../_shared/db/adminClient.ts';
import { json } from '../_shared/http/responses.ts';
import { parseJsonBody } from '../_shared/validation/parseJsonBody.ts';
import { fetchOpenFoodFactsProduct } from './openFoodFacts.ts';
import { createBarcodeRepository } from './repository.ts';
import { barcodeRequestSchema } from './schema.ts';
import { createBarcodeService } from './service.ts';

/**
 * POST /food-barcode { barcode } → 200 { food }. Premium (`nutrition_advanced`). Products come
 * from the shared cache, or from Open Food Facts once and are cached for everyone.
 */
export const handler = async (
  request: Request,
  cors: Record<string, string>,
): Promise<Response> => {
  const { userId, client } = await requireUser(request);
  const { barcode } = await parseJsonBody(request, barcodeRequestSchema);
  const service = createBarcodeService({
    repository: createBarcodeRepository(client, userId, createAdminClient()),
    fetchProduct: fetchOpenFoodFactsProduct,
    now: () => new Date(),
  });
  return json({ food: await service.lookup(barcode) }, 200, cors);
};
