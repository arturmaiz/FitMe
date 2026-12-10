import { getExercise } from '../catalog/catalog.ts';

import type { Muscle } from '../catalog/stressTags.ts';
import type { PlanItemDraft, PlanSessionDraft } from '../schemas/plan.ts';

/** Hard weekly sets per muscle above which recovery suffers. */
export const MAX_WEEKLY_SETS_PER_MUSCLE = 24;

/** Strength main work counts towards a muscle's weekly volume. */
const countsTowardsVolume = (item: PlanItemDraft): boolean =>
  item.section === 'main' && getExercise(item.exercise_id)?.activity === 'strength';

/** Hard sets per primary muscle across the week. */
export const weeklySetsByMuscle = (sessions: readonly PlanSessionDraft[]): Map<Muscle, number> => {
  const totals = new Map<Muscle, number>();
  for (const item of sessions.flatMap((session) => session.items)) {
    if (!countsTowardsVolume(item)) continue;
    for (const muscle of getExercise(item.exercise_id)?.primaryMuscles ?? []) {
      totals.set(muscle, (totals.get(muscle) ?? 0) + item.sets);
    }
  }
  return totals;
};

/**
 * Brings every muscle within the weekly limit by taking sets off the items that train it, latest
 * sessions first and never below two sets, then by dropping exercises from sessions that keep at
 * least two other main items. Mutates and returns `sessions`.
 */
export const capWeeklyVolume = (sessions: PlanSessionDraft[]): PlanSessionDraft[] => {
  for (;;) {
    const over = [...weeklySetsByMuscle(sessions)].find(
      ([, sets]) => sets > MAX_WEEKLY_SETS_PER_MUSCLE,
    )?.[0];
    if (!over) return sessions;
    const trains = (item: PlanItemDraft) =>
      countsTowardsVolume(item) && getExercise(item.exercise_id)?.primaryMuscles.includes(over);
    const items = sessions
      .flatMap((session) => session.items)
      .filter(trains)
      .reverse();
    const reducible = items.find((item) => item.sets > 2);
    if (reducible) {
      reducible.sets -= 1;
      continue;
    }
    // Still over at two sets each: drop an exercise from a session that keeps other main work.
    const session = [...sessions]
      .reverse()
      .find(
        (candidate) =>
          candidate.items.some(trains) &&
          candidate.items.filter((item) => item.section === 'main').length > 2,
      );
    const index = session ? session.items.findLastIndex(trains) : -1;
    if (!session || index < 0) return sessions;
    session.items.splice(index, 1);
  }
};
