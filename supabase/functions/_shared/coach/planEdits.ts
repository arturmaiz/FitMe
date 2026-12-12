import {
  applyPlanChange,
  buildAllowlist,
  finalizePlan,
  maxRpeFor,
  type PlanChange,
  type PlanChangeDiff,
  toPlanDraft,
  validatePlan,
} from '@hayde/domain';

import { loadPlannerInput } from '../planning/service.ts';
import { toEditablePlan } from './snapshot.ts';

import type { PlanRepository } from '../planning/repository.ts';
import type { StoredPlan } from './snapshotRepository.ts';

/** An item as apply_coach_proposal() writes it. */
export interface AppliedItem {
  id: string;
  exercise_id: string;
  sets: number;
  reps: number | null;
  duration_seconds: number | null;
  distance_m: number | null;
  rpe_target: number;
  swapped_from_id: string | null;
  protects: string[];
}

export type CheckedChange =
  | {
      ok: true;
      diff: PlanChangeDiff[];
      items: AppliedItem[];
      sessions: { id: string; day_of_week: number }[];
    }
  | { ok: false; errors: string[] };

/**
 * Applies a proposed change to the current plan and checks the result exactly as a new plan is
 * checked: every changed exercise must be in today's safety allowlist (injuries, recent pain,
 * tier, equipment, level), and the whole week must pass validatePlan. Items the change leaves
 * untouched keep their exercise (they were approved when the plan was built; the plan screen
 * flags them if they have since become unsafe). A deload only lowers load, so it keeps them all.
 * Runs when the coach proposes and again when the trainee approves.
 */
export const checkPlanChange = async (
  planRepository: PlanRepository,
  plan: StoredPlan,
  change: PlanChange,
  now: Date,
): Promise<CheckedChange> => {
  const current = toEditablePlan(plan);
  const applied = applyPlanChange(current, change);
  if (!applied.ok) return { ok: false, errors: [applied.error] };
  if (change.kind === 'rebuild_block') return { ok: true, diff: [], items: [], sessions: [] };

  const { input } = await loadPlannerInput({ repository: planRepository, now: () => now });
  const allowlist = buildAllowlist(input);
  const before = new Map(current.sessions.flatMap((s) => s.items.map((item) => [item.id, item])));
  const kept = applied.plan.sessions.flatMap((session) =>
    session.items.flatMap((item) => {
      const original = before.get(item.id);
      const isUnchanged = JSON.stringify(original) === JSON.stringify(item);
      return isUnchanged ||
        (change.kind === 'add_deload' && original?.exercise_id === item.exercise_id)
        ? [item.exercise_id]
        : [];
    }),
  );
  const longest = Math.max(...plan.plan_sessions.map((session) => session.estimated_minutes), 1);
  const sorted = [...applied.plan.sessions].sort((a, b) => a.day_of_week - b.day_of_week);
  const validation = validatePlan(toPlanDraft({ ...applied.plan, sessions: sorted }), {
    allowedIds: new Set([...allowlist.allowedIds, ...kept]),
    sessionCount: current.sessions.length,
    // A plan built for an older time budget stays valid, but a change may not make it longer.
    minutesPerSession: Math.max(input.minutesPerSession, Math.ceil(longest / 1.25)),
    maxRpe: maxRpeFor(input.experience, input.safety.isConservative),
  });
  if (!validation.ok) return { ok: false, errors: validation.errors };

  const final = finalizePlan(validation.plan, 'ai', input.safety);
  const items = sorted.flatMap((session, sessionIndex) =>
    session.items.flatMap((item, itemIndex) => {
      const finalItem = final.sessions[sessionIndex]?.items[itemIndex];
      if (!finalItem) return [];
      return [
        {
          id: item.id,
          exercise_id: finalItem.exercise_id,
          sets: finalItem.sets,
          reps: finalItem.reps,
          duration_seconds: finalItem.duration_seconds,
          distance_m: finalItem.distance_m,
          rpe_target: finalItem.rpe_target,
          swapped_from_id: finalItem.swapped_from_id,
          protects: finalItem.protects,
        },
      ];
    }),
  );
  return {
    ok: true,
    diff: applied.diff,
    items,
    sessions: sorted.map((session) => ({ id: session.id, day_of_week: session.day_of_week })),
  };
};
