import { BODY_REGIONS, pickOption, SEVERITIES } from '../schemas/constants.ts';
import { healthScreenAnswersSchema } from '../schemas/healthScreen.ts';
import { isConservativeMode } from './conservativeMode.ts';

import type { SafetyCondition, SafetyContext } from './evaluateExercise.ts';

/** The stored shape of a health condition, as both the web app and the Edge Functions read it. */
export interface StoredCondition {
  body_region: string;
  severity: number;
  is_active: boolean;
}

/**
 * Builds the safety context from stored rows: active injuries, plus conservative mode from the
 * health screen (a missing or unreadable screen counts as conservative). Shared by the library,
 * the plan screens and the `generate-plan` function, so they always agree.
 */
export const buildSafetyContext = (
  conditions: readonly StoredCondition[],
  parqAnswers: unknown,
): SafetyContext => {
  const active: SafetyCondition[] = [];
  for (const condition of conditions) {
    if (!condition.is_active) continue;
    const region = pickOption(BODY_REGIONS, condition.body_region);
    const severity = pickOption(SEVERITIES, condition.severity);
    if (region && severity) active.push({ region, severity });
  }
  const answers = healthScreenAnswersSchema.safeParse(parqAnswers);
  return {
    conditions: active,
    isConservative: isConservativeMode(answers.success ? answers.data : null),
  };
};
