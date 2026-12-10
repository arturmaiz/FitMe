import { z } from 'zod';

import { EXPERIENCE_LEVELS, SEXES, UNIT_SYSTEMS } from './constants.ts';
import { optionalDecimal, optionalInt, optionalText } from './fields.ts';

/** Editable profile fields. Mirrors `public.profiles` check constraints. */
export const profileInputSchema = z.object({
  display_name: optionalText(80),
  birth_year: optionalInt(1900, 2100),
  sex: z.enum(SEXES).nullable(),
  height_cm: optionalDecimal(50, 280),
  weight_kg: optionalDecimal(20, 400),
  experience_level: z.enum(EXPERIENCE_LEVELS).nullable(),
  units: z.enum(UNIT_SYSTEMS),
  timezone: z.string().trim().min(1).max(64),
});

export type ProfileInput = z.output<typeof profileInputSchema>;
