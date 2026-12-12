import { z } from 'zod';

/** Request body of POST /food-barcode; shared with the web client through the domain package. */
export { barcodeRequestSchema } from '@hayde/domain';

/** A catalog food as the client receives it, in the same shape as `search_foods()` rows. */
export const barcodeFoodSchema = z.object({
  id: z.string(),
  name: z.string(),
  brand: z.string().nullable(),
  unit: z.enum(['g', 'ml']),
  kcal: z.number(),
  protein_g: z.number(),
  carbs_g: z.number(),
  fat_g: z.number(),
  serving_g: z.number().nullable(),
});
export type BarcodeFood = z.output<typeof barcodeFoodSchema>;
