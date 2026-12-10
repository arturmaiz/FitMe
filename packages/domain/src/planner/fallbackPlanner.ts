import { getExercise } from '../catalog/catalog.ts';
import { evaluateExercise, protectedRegions } from '../safety/evaluateExercise.ts';
import { buildAllowlist, type PlannerAllowlist } from './allowlist.ts';
import { buildFlowSession, buildRunSession, buildStrengthSession } from './buildSessions.ts';
import { describeRulesPlan } from './rationale.ts';
import { strengthSplit } from './templates/strengthBlueprints.ts';
import { scheduleWeek } from './weeklySchedule.ts';
import { capWeeklyVolume } from './weeklyVolume.ts';

import type { PlanDraft, PlanSessionDraft } from '../schemas/plan.ts';
import type { PlannerInput } from './plannerInput.ts';

/**
 * The deterministic rule-based planner. Free users get its plans, and it is the fallback whenever
 * the AI is unavailable or its output fails validation, so it must always produce a valid week.
 */
export const fallbackPlanner = (
  input: PlannerInput,
  allowlist: PlannerAllowlist = buildAllowlist(input),
): PlanDraft => {
  const schedule = scheduleWeek(input);
  const split = strengthSplit(schedule.filter((day) => day.activity === 'strength').length);
  const strengthCounts = new Map<string, number>();
  let strengthIndex = 0;
  let runIndex = 0;

  const sessions: PlanSessionDraft[] = schedule.map(({ dayOfWeek, activity }) => {
    const context = { input, allowlist, used: new Set<string>() };
    const build = () => {
      switch (activity) {
        case 'strength': {
          const day = split[strengthIndex] ?? 'full';
          strengthIndex += 1;
          const seen = strengthCounts.get(day) ?? 0;
          strengthCounts.set(day, seen + 1);
          const total = split.filter((type) => type === day).length;
          const label = total > 1 ? (['A', 'B', 'C'][seen % 3] ?? '') : '';
          return buildStrengthSession(day, context, input.variant + seen, label);
        }
        case 'running':
          runIndex += 1;
          return buildRunSession(context, runIndex - 1);
        default:
          return buildFlowSession(activity, context);
      }
    };
    const body = build();
    const hasMain = body.items.some((item) => item.section === 'main');
    // Every session needs real work; if injuries rule everything out, mobility always remains.
    const safeBody = hasMain ? body : buildFlowSession('mobility', { ...context, used: new Set() });
    return { day_of_week: dayOfWeek, ...safeBody };
  });

  capWeeklyVolume(sessions);
  const swapCount = sessions
    .flatMap((session) => session.items)
    .filter((item) => {
      const original = item.swapped_from_id ? getExercise(item.swapped_from_id) : undefined;
      return original && protectedRegions(evaluateExercise(original, input.safety)).length > 0;
    }).length;
  return {
    rationale: describeRulesPlan(input.goal, sessions, {
      swapCount,
      isConservative: input.safety.isConservative,
    }),
    sessions,
  };
};
