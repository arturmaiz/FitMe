export { isConservativeMode } from './conservativeMode.ts';
export { REGION_STRESS_TAGS } from './contraindications.ts';
export {
  evaluateExercise,
  protectedRegions,
  type SafetyCondition,
  type SafetyContext,
  type SafetyReason,
  type SafetyStatus,
  type SafetyVerdict,
} from './evaluateExercise.ts';
export { filterAllowedExercises, type SafetyFilterResult } from './filterAllowedExercises.ts';
export {
  findSubstitutes,
  type Substitute,
  type SubstituteOptions,
  type SwapMatch,
} from './substitutions.ts';
export { buildSafetyContext, type StoredCondition } from './buildSafetyContext.ts';
export { regionsLoadedBy, withPainIn } from './painSwap.ts';
