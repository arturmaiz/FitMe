import { z } from 'zod';

import { optionalDecimal, optionalText, requiredDecimal } from './fields.ts';

/** A body-weight entry. Mirrors `public.body_metrics` (one per day). */
export const bodyMetricInputSchema = z.object({
  measured_on: z.iso.date(),
  weight_kg: requiredDecimal(20, 400),
  body_fat_pct: optionalDecimal(2, 70),
  notes: optionalText(300),
});

export type BodyMetricInput = z.output<typeof bodyMetricInputSchema>;
