import { type BodyRegion, estimateOneRepMax, getExercise, regionsLoadedBy } from '@hayde/domain';

import type { StoredWorkout } from './snapshotRepository.ts';

const DAY_MS = 86_400_000;

/** A timestamp's calendar date (YYYY-MM-DD) in the trainee's timezone. */
export const localDate = (iso: string | Date, timezone: string): string => {
  const format = (zone: string) =>
    new Intl.DateTimeFormat('en-CA', {
      timeZone: zone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date(iso));
  try {
    return format(timezone);
  } catch {
    return format('UTC');
  }
};

/** One pain report per workout and region the painful exercise loads. */
export const painReports = (workouts: readonly StoredWorkout[]) =>
  workouts.flatMap((workout) => {
    const regions = new Set<BodyRegion>();
    for (const set of workout.set_logs) {
      const exercise = set.pain_flag && set.exercise_id ? getExercise(set.exercise_id) : undefined;
      if (exercise) for (const region of regionsLoadedBy(exercise)) regions.add(region);
    }
    return [...regions].map((region) => ({ region, at: new Date(workout.performed_at) }));
  });

const bestE1rm = (workouts: readonly StoredWorkout[]) => {
  const best = new Map<string, number>();
  for (const workout of workouts) {
    for (const set of workout.set_logs) {
      if (!set.exercise_id || set.weight_kg === null || set.reps === null) continue;
      const e1rm = estimateOneRepMax(set.weight_kg, set.reps);
      if (e1rm !== null && e1rm > (best.get(set.exercise_id) ?? 0)) best.set(set.exercise_id, e1rm);
    }
  }
  return best;
};

/** Best e1RM per week for lifts trained in each of the last `weeks` weeks, oldest week first. */
export const liftHistory = (workouts: readonly StoredWorkout[], now: Date, weeks = 4) => {
  const buckets = Array.from({ length: weeks }, (_, index) => {
    const to = now.getTime() - (weeks - 1 - index) * 7 * DAY_MS;
    return bestE1rm(
      workouts.filter((workout) => {
        const at = Date.parse(workout.performed_at);
        return at > to - 7 * DAY_MS && at <= to;
      }),
    );
  });
  const ids = [...(buckets[0]?.keys() ?? [])];
  return ids.flatMap((exerciseId) => {
    const weeklyBest = buckets.map((bucket) => bucket.get(exerciseId));
    return weeklyBest.every((value) => value !== undefined)
      ? [{ exerciseId, weeklyBest: weeklyBest as number[] }]
      : [];
  });
};

/** What happened between `from` and `to`, with PRs measured against everything before. */
export const periodStats = (workouts: readonly StoredWorkout[], from: Date, to: Date) => {
  const inside = workouts.filter((workout) => {
    const at = Date.parse(workout.performed_at);
    return at >= from.getTime() && at < to.getTime();
  });
  const before = bestE1rm(
    workouts.filter((workout) => Date.parse(workout.performed_at) < from.getTime()),
  );
  const prs = [...bestE1rm(inside)].filter(
    ([id, best]) => before.has(id) && best > (before.get(id) ?? Infinity),
  ).length;
  const rpes = inside.flatMap((workout) => (workout.rpe === null ? [] : [workout.rpe]));
  return {
    done: inside.length,
    minutes: inside.reduce((sum, workout) => sum + (workout.duration_minutes ?? 0), 0),
    averageRpe:
      rpes.length === 0
        ? null
        : Math.round((rpes.reduce((a, b) => a + b, 0) / rpes.length) * 10) / 10,
    painReports: painReports(inside).length,
    prs,
  };
};
