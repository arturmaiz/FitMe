import { z } from 'zod';

/**
 * Health screen questions, paraphrasing the general questions of the PAR-Q+. A "yes" to any of
 * them means the user should check with a health professional, and plans start in conservative
 * mode. The wording lives in i18n under `onboarding.screen.q.<key>`.
 */
export const HEALTH_SCREEN_QUESTIONS = [
  'heart_condition',
  'chest_pain',
  'dizziness',
  'chronic_condition',
  'medication',
  'bone_joint_problem',
  'supervised_only',
] as const;

export type HealthScreenQuestion = (typeof HEALTH_SCREEN_QUESTIONS)[number];

/** Answers to every question. Mirrors `public.profiles.parq_answers`. */
export const healthScreenAnswersSchema = z.object(
  Object.fromEntries(HEALTH_SCREEN_QUESTIONS.map((key) => [key, z.boolean()])) as Record<
    HealthScreenQuestion,
    z.ZodBoolean
  >,
);

export type HealthScreenAnswers = z.output<typeof healthScreenAnswersSchema>;
