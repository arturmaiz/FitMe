import { isBlockedLoad, REGION_STRESS_TAGS } from './contraindications.ts';

import type { StressTag } from '../catalog/stressTags.ts';
import type { Exercise } from '../catalog/types.ts';
import type { BodyRegion, Severity } from '../schemas/constants.ts';

/** An active injury, reduced to what the safety engine needs. */
export interface SafetyCondition {
  region: BodyRegion;
  severity: Severity;
}

export interface SafetyContext {
  conditions: readonly SafetyCondition[];
  /** PAR-Q+ red flag or no health screen: caps intensity and removes high-impact work. */
  isConservative: boolean;
}

export type SafetyReason =
  | { kind: 'injury'; region: BodyRegion; severity: Severity; tag: StressTag }
  | { kind: 'conservative'; cause: 'impact' | 'high_load' };

export type SafetyStatus = 'allowed' | 'caution' | 'blocked';

export interface SafetyVerdict {
  status: SafetyStatus;
  /** Why it is blocked, or why it needs caution. Empty when allowed. */
  reasons: SafetyReason[];
}

const injuryReasons = (exercise: Exercise, condition: SafetyCondition): SafetyReason[] =>
  REGION_STRESS_TAGS[condition.region]
    .filter((tag) => exercise.stressTags.includes(tag))
    .map((tag) => ({
      kind: 'injury',
      region: condition.region,
      severity: condition.severity,
      tag,
    }));

/**
 * Deterministic safety verdict for one exercise. The same code runs in the browser and in the
 * Edge Functions, and it never depends on the user's tier.
 */
export const evaluateExercise = (exercise: Exercise, context: SafetyContext): SafetyVerdict => {
  const blocked: SafetyReason[] = [];
  const cautions: SafetyReason[] = [];

  for (const condition of context.conditions) {
    const reasons = injuryReasons(exercise, condition);
    if (reasons.length === 0) continue;
    if (isBlockedLoad(condition.severity, exercise.load)) blocked.push(...reasons);
    else cautions.push(...reasons);
  }

  if (context.isConservative) {
    if (exercise.stressTags.includes('impact'))
      blocked.push({ kind: 'conservative', cause: 'impact' });
    if (exercise.load === 'high') blocked.push({ kind: 'conservative', cause: 'high_load' });
  }

  if (blocked.length > 0) return { status: 'blocked', reasons: blocked };
  if (cautions.length > 0) return { status: 'caution', reasons: cautions };
  return { status: 'allowed', reasons: [] };
};

/** The body regions a verdict protects, without duplicates, for "protects your knee" copy. */
export const protectedRegions = (verdict: SafetyVerdict): BodyRegion[] => [
  ...new Set(
    verdict.reasons.flatMap((reason) => (reason.kind === 'injury' ? [reason.region] : [])),
  ),
];
