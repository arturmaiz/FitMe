import { z } from 'zod';

import { ACTIVITIES, EQUIPMENT, PRIMARY_GOALS } from './constants.ts';
import { optionalIsoDate, requiredInt } from './fields.ts';

/** A training goal. Mirrors `public.goals`. */
export const goalInputSchema = z.object({
  primary_goal: z.enum(PRIMARY_GOALS),
  target_date: optionalIsoDate,
  days_per_week: requiredInt(1, 7),
  minutes_per_session: requiredInt(10, 180),
  equipment: z.array(z.enum(EQUIPMENT)),
  preferred_activities: z.array(z.enum(ACTIVITIES)).min(1),
  is_active: z.boolean(),
});

export type GoalInput = z.output<typeof goalInputSchema>;
