import { getExercise } from '../catalog/catalog.ts';
import { planDraftSchema, type PlanDraft } from '../schemas/plan.ts';
import { estimateSessionMinutes } from './estimateDuration.ts';
import { MAX_WEEKLY_SETS_PER_MUSCLE, weeklySetsByMuscle } from './weeklyVolume.ts';

export interface PlanRules {
  /** Exercises the safety engine allows for this user (and tier, equipment, level). */
  allowedIds: ReadonlySet<string>;
  sessionCount: number;
  minutesPerSession: number;
  maxRpe: number;
}

export type PlanValidation = { ok: true; plan: PlanDraft } | { ok: false; errors: string[] };

/** Sessions may run this much over the user's time before the plan is rejected. */
const TIME_TOLERANCE = 1.25;

/**
 * Checks a plan from any planner. The errors are plain English because they are also fed back to
 * the AI for its one retry. Safety is non-negotiable: any exercise outside the allowlist fails.
 */
export const validatePlan = (candidate: unknown, rules: PlanRules): PlanValidation => {
  const parsed = planDraftSchema.safeParse(candidate);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues
        .slice(0, 10)
        .map((issue) => `${issue.path.join('.')}: ${issue.message}`),
    };
  }
  const plan = parsed.data;
  const errors: string[] = [];

  if (plan.sessions.length !== rules.sessionCount) {
    errors.push(
      `Plan exactly ${String(rules.sessionCount)} sessions; got ${String(plan.sessions.length)}.`,
    );
  }
  const days = plan.sessions.map((session) => session.day_of_week);
  if (new Set(days).size !== days.length) errors.push('Use each day_of_week at most once.');
  if (new Set(days).size >= 7) errors.push('Leave at least one rest day.');

  for (const session of plan.sessions) {
    const where = `Session on day ${String(session.day_of_week)}`;
    if (!session.items.some((item) => item.section === 'main')) {
      errors.push(`${where} has no main items.`);
    }
    const seen = new Set<string>();
    for (const item of session.items) {
      const exercise = getExercise(item.exercise_id);
      if (!exercise || !rules.allowedIds.has(item.exercise_id)) {
        errors.push(`${where}: "${item.exercise_id}" is not in the allowed exercise list.`);
        continue;
      }
      if (seen.has(item.exercise_id)) errors.push(`${where}: "${item.exercise_id}" appears twice.`);
      seen.add(item.exercise_id);
      if (item.swapped_from_id !== null && !getExercise(item.swapped_from_id)) {
        errors.push(
          `${where}: swapped_from_id "${item.swapped_from_id}" is not a catalog exercise.`,
        );
      }

      const amounts = {
        reps: item.reps !== null,
        time: item.duration_seconds !== null,
        distance: item.distance_m !== null,
      };
      const filled = Object.values(amounts).filter(Boolean).length;
      if (filled !== 1 || !amounts[exercise.measure]) {
        errors.push(
          `${where}: "${exercise.id}" is measured by ${exercise.measure}; set only that amount.`,
        );
      }
      if (item.rpe_target > rules.maxRpe) {
        errors.push(
          `${where}: "${exercise.id}" targets RPE ${String(item.rpe_target)}; the maximum is ${String(rules.maxRpe)}.`,
        );
      }
    }

    const minutes = estimateSessionMinutes(session.items);
    if (minutes > rules.minutesPerSession * TIME_TOLERANCE) {
      errors.push(
        `${where} takes about ${String(minutes)} minutes; keep it within ${String(rules.minutesPerSession)}.`,
      );
    }
  }

  for (const [muscle, sets] of weeklySetsByMuscle(plan.sessions)) {
    if (sets > MAX_WEEKLY_SETS_PER_MUSCLE) {
      errors.push(
        `${muscle} gets ${String(sets)} hard sets a week; keep it at or below ${String(MAX_WEEKLY_SETS_PER_MUSCLE)}.`,
      );
    }
  }

  return errors.length > 0 ? { ok: false, errors } : { ok: true, plan };
};
