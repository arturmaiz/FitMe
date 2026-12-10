import { z } from 'zod';

import { ACTIVITIES, EQUIPMENT, EXPERIENCE_LEVELS, PRIMARY_GOALS, SEXES } from './constants.ts';
import { optionalDecimal, optionalInt } from './fields.ts';

/** Wizard steps, in order. `public.profiles.onboarding_step` stores the index of the next one. */
export const ONBOARDING_STEPS = [
  'goal',
  'activities',
  'schedule',
  'body',
  'injuries',
  'screen',
] as const;

export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];

export const MINUTES_PER_SESSION_OPTIONS = [20, 30, 45, 60, 75, 90] as const;

/**
 * The non-health answers kept on `public.profiles.onboarding_draft` until onboarding finishes.
 * Everything is optional because the draft fills up one step at a time.
 */
export const onboardingDraftSchema = z.object({
  primary_goal: z.enum(PRIMARY_GOALS).optional(),
  preferred_activities: z.array(z.enum(ACTIVITIES)).max(ACTIVITIES.length).optional(),
  days_per_week: z.number().int().min(1).max(7).optional(),
  minutes_per_session: z.number().int().min(10).max(180).optional(),
  equipment: z.array(z.enum(EQUIPMENT)).max(EQUIPMENT.length).optional(),
});

export type OnboardingDraft = z.output<typeof onboardingDraftSchema>;

/** Reads a stored draft, dropping it entirely if it no longer matches the schema. */
export const parseOnboardingDraft = (value: unknown): OnboardingDraft => {
  const result = onboardingDraftSchema.safeParse(value);
  return result.success ? result.data : {};
};

/** The "body and experience" step. Experience is required because it drives plan volume. */
export const onboardingBodySchema = z.object({
  birth_year: optionalInt(1900, 2100),
  sex: z.enum(SEXES).nullable(),
  height_cm: optionalDecimal(50, 280),
  weight_kg: optionalDecimal(20, 400),
  // An unanswered select submits '', which should read as "missing" rather than "invalid".
  experience_level: z.preprocess(
    (value) => (value === '' ? undefined : value),
    z.enum(EXPERIENCE_LEVELS),
  ),
});

export type OnboardingBodyInput = z.output<typeof onboardingBodySchema>;
