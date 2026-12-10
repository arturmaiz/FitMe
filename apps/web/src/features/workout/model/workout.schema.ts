import { z } from 'zod';

import { workoutLogInputSchema } from '@hayde/domain';

import { fromDateTimeLocal } from '@shared/utils/format/date';

/**
 * The form edits `performed_at` as a local date-time; it becomes an ISO timestamp on submit.
 * Everything else is the shared domain schema.
 */
export const workoutFormSchema = workoutLogInputSchema.extend({
  performed_at: z
    .string()
    .refine((value) => !Number.isNaN(Date.parse(value)))
    .transform(fromDateTimeLocal),
});

export type WorkoutFormValues = z.input<typeof workoutFormSchema>;
export type WorkoutFormOutput = z.output<typeof workoutFormSchema>;
