import { getExercise } from '../catalog/catalog.ts';
import { evaluateExercise, protectedRegions } from '../safety/evaluateExercise.ts';
import { estimateSessionMinutes } from './estimateDuration.ts';

import type { SafetyContext } from '../safety/evaluateExercise.ts';
import type {
  FinalPlan,
  FinalPlanItem,
  PlanDraft,
  PlanItemDraft,
  PlanSource,
} from '../schemas/plan.ts';

/**
 * Which injured regions a swap protects, computed by the safety engine rather than trusted from
 * the planner. A swap that protects nothing (e.g. a made-up one) loses its swap note.
 */
const annotateSwap = (item: PlanItemDraft, safety: SafetyContext): FinalPlanItem => {
  const original = item.swapped_from_id ? getExercise(item.swapped_from_id) : undefined;
  const chosen = getExercise(item.exercise_id);
  if (!original || !chosen || original.id === chosen.id) {
    return { ...item, swapped_from_id: null, protects: [] };
  }
  const stillLoaded = new Set(protectedRegions(evaluateExercise(chosen, safety)));
  const protects = protectedRegions(evaluateExercise(original, safety)).filter(
    (region) => !stillLoaded.has(region),
  );
  return protects.length > 0
    ? { ...item, protects }
    : { ...item, swapped_from_id: null, protects: [] };
};

/** Turns a validated draft into the plan the database stores: swaps explained, days in order. */
export const finalizePlan = (
  draft: PlanDraft,
  source: PlanSource,
  safety: SafetyContext,
): FinalPlan => ({
  source,
  rationale: draft.rationale,
  is_conservative: safety.isConservative,
  sessions: [...draft.sessions]
    .sort((a, b) => a.day_of_week - b.day_of_week)
    .map((session) => ({
      ...session,
      estimated_minutes: Math.min(estimateSessionMinutes(session.items), 300),
      items: session.items.map((item) => annotateSwap(item, safety)),
    })),
});
