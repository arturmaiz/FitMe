import type { HealthScreenAnswers } from '../schemas/healthScreen.ts';

/**
 * Whether plans must start in conservative mode: capped intensity and no high-impact work.
 *
 * Safety defaults to caution, so a missing health screen (never answered, or erased when consent
 * was withdrawn) counts the same as a "yes" to any question.
 */
export const isConservativeMode = (answers: HealthScreenAnswers | null): boolean =>
  answers === null || Object.values(answers).some(Boolean);
