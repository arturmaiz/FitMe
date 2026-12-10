import { z } from 'zod';

import { ACTIVITIES, PLAN_SECTIONS } from '@hayde/domain';

export { generatePlanRequestSchema } from '@hayde/domain';

/**
 * The JSON schema Claude must fill. `exercise_id` is an enum of the user's allowlist, so the
 * model cannot even name a blocked exercise. Numeric bounds are left to `validatePlan`, which
 * produces readable errors for the retry.
 */
export const aiPlanSchema = (allowedIds: readonly string[], swappableIds: readonly string[]) => {
  const [firstAllowed, ...otherAllowed] = allowedIds;
  if (firstAllowed === undefined) throw new Error('The allowlist is empty');
  const exerciseId = z.enum([firstAllowed, ...otherAllowed]);
  const [firstSwappable, ...otherSwappable] = swappableIds;
  const swappedFrom =
    firstSwappable === undefined
      ? z.null()
      : z.enum([firstSwappable, ...otherSwappable]).nullable();

  return z.object({
    rationale: z.string(),
    sessions: z.array(
      z.object({
        day_of_week: z.number().int(),
        title: z.string(),
        focus: z.enum(ACTIVITIES),
        items: z.array(
          z.object({
            exercise_id: exerciseId,
            section: z.enum(PLAN_SECTIONS),
            sets: z.number().int(),
            reps: z.number().int().nullable(),
            duration_seconds: z.number().int().nullable(),
            distance_m: z.number().int().nullable(),
            rpe_target: z.number().int(),
            rest_seconds: z.number().int(),
            notes: z.string().nullable(),
            swapped_from_id: swappedFrom,
          }),
        ),
      }),
    ),
  });
};
