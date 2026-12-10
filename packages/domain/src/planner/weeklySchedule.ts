import { sessionsPerWeek, type PlannerInput } from './plannerInput.ts';
import { GOAL_ACTIVITY_WEIGHT, TRAINING_DAYS } from './templates/activityTemplates.ts';

import type { Activity } from '../schemas/constants.ts';

export interface ScheduledDay {
  dayOfWeek: number;
  activity: Activity;
}

/** Shares `count` sessions among activities by weight (largest remainder), at least one each. */
const allocate = (
  activities: readonly Activity[],
  weights: Record<Activity, number>,
  count: number,
) => {
  const ranked = [...activities].sort((a, b) => weights[b] - weights[a]);
  const chosen = ranked.slice(0, Math.min(count, ranked.length));
  const counts = new Map<Activity, number>(chosen.map((activity) => [activity, 1]));
  const spare = count - chosen.length;
  if (spare <= 0) return counts;

  const total = chosen.reduce((sum, activity) => sum + weights[activity], 0);
  const shares = chosen.map((activity) => {
    const exact = (spare * weights[activity]) / total;
    return { activity, whole: Math.floor(exact), fraction: exact - Math.floor(exact) };
  });
  let left = spare;
  for (const share of shares) {
    counts.set(share.activity, (counts.get(share.activity) ?? 0) + share.whole);
    left -= share.whole;
  }
  for (const share of [...shares].sort((a, b) => b.fraction - a.fraction).slice(0, left)) {
    counts.set(share.activity, (counts.get(share.activity) ?? 0) + 1);
  }
  return counts;
};

/** Orders sessions so the same activity does not land on consecutive days where avoidable. */
const interleave = (counts: Map<Activity, number>, weights: Record<Activity, number>) => {
  const order: Activity[] = [];
  const remaining = new Map(counts);
  while ([...remaining.values()].some((n) => n > 0)) {
    const previous = order.at(-1);
    const candidates = [...remaining.entries()]
      .filter(([, n]) => n > 0)
      .sort(([a, na], [b, nb]) => nb - na || weights[b] - weights[a]);
    const next = candidates.find(([activity]) => activity !== previous) ?? candidates[0];
    if (!next) break;
    order.push(next[0]);
    remaining.set(next[0], next[1] - 1);
  }
  return order;
};

/** The week's training days and what each one trains. */
export const scheduleWeek = (input: PlannerInput): ScheduledDay[] => {
  const count = sessionsPerWeek(input.daysPerWeek);
  const activities: Activity[] = input.activities.length > 0 ? [...input.activities] : ['strength'];
  const weights = GOAL_ACTIVITY_WEIGHT[input.goal];
  const order = interleave(allocate(activities, weights, count), weights);
  const days = TRAINING_DAYS[count] ?? [];
  return order.map((activity, index) => ({ dayOfWeek: days[index] ?? index + 1, activity }));
};
