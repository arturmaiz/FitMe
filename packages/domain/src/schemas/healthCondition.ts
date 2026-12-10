import { z } from 'zod';

import { BODY_REGIONS, BODY_SIDES, CONDITION_TYPES } from './constants.ts';
import { optionalText, requiredInt } from './fields.ts';

/** An injury or health condition. Mirrors `public.health_conditions`. */
export const healthConditionInputSchema = z.object({
  body_region: z.enum(BODY_REGIONS),
  side: z.enum(BODY_SIDES),
  condition_type: z.enum(CONDITION_TYPES),
  severity: requiredInt(1, 3),
  notes: optionalText(500),
  is_active: z.boolean(),
});

export type HealthConditionInput = z.output<typeof healthConditionInputSchema>;
