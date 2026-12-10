import {
  ACTIVITIES,
  getExercise,
  pickOption,
  PLAN_SECTIONS,
  type WorkoutLogInput,
} from '@hayde/domain';

import type { PlanSession } from '@features/plan';

import type {
  ActiveItem,
  ActiveSet,
  ActiveWorkout,
  FinishDetails,
} from '../model/activeWorkout.schema';

// Pure transitions of a guided workout. Each returns a new object; storage happens in the hook.

const DEFAULT_REPS = 10;
const DEFAULT_SECONDS = 30;
const MAX_MINUTES = 600;

const freshSets = (
  count: number,
  target: ActiveItem['target'],
  exerciseId: string,
): ActiveSet[] => {
  const measure = getExercise(exerciseId)?.measure ?? 'reps';
  return Array.from({ length: count }, () => ({
    reps: measure === 'reps' ? (target.reps ?? DEFAULT_REPS) : null,
    weight_kg: null,
    duration_seconds: measure === 'time' ? (target.duration_seconds ?? DEFAULT_SECONDS) : null,
    rpe: null,
    isDone: false,
  }));
};

export const startWorkout = (session: PlanSession, userId: string, now: Date): ActiveWorkout => ({
  version: 1,
  id: crypto.randomUUID(),
  userId,
  planSessionId: session.id,
  title: session.title,
  activity: pickOption(ACTIVITIES, session.focus) ?? 'strength',
  startedAt: now.toISOString(),
  current: 0,
  rest: null,
  items: session.items.map((item) => {
    const target = {
      reps: item.reps,
      duration_seconds: item.duration_seconds,
      distance_m: item.distance_m,
      rpe_target: item.rpe_target,
      rest_seconds: item.rest_seconds,
    };
    return {
      planItemId: item.id,
      exerciseId: item.exercise_id,
      swappedFromId: null,
      section: pickOption(PLAN_SECTIONS, item.section) ?? 'main',
      target,
      sets: freshSets(item.sets, target, item.exercise_id),
      hasPain: false,
    };
  }),
});

const replaceItem = (workout: ActiveWorkout, index: number, item: ActiveItem): ActiveWorkout => ({
  ...workout,
  items: workout.items.map((candidate, i) => (i === index ? item : candidate)),
});

export const updateSet = (
  workout: ActiveWorkout,
  itemIndex: number,
  setIndex: number,
  patch: Partial<ActiveSet>,
): ActiveWorkout => {
  const item = workout.items[itemIndex];
  if (!item) return workout;
  const sets = item.sets.map((set, i) => (i === setIndex ? { ...set, ...patch } : set));
  return replaceItem(workout, itemIndex, { ...item, sets });
};

/**
 * Marks a set done. More sets to go: the rest timer starts. Last set: the session moves on to
 * the next exercise.
 */
export const completeSet = (
  workout: ActiveWorkout,
  itemIndex: number,
  setIndex: number,
  now: number,
): ActiveWorkout => {
  const next = updateSet(workout, itemIndex, setIndex, { isDone: true });
  const item = next.items[itemIndex];
  if (!item) return next;
  if (item.sets.some((set) => !set.isDone)) {
    const seconds = item.target.rest_seconds;
    return { ...next, rest: seconds > 0 ? { endsAt: now + seconds * 1000, seconds } : null };
  }
  return { ...next, rest: null, current: Math.min(itemIndex + 1, next.items.length - 1) };
};

export const addSet = (workout: ActiveWorkout, itemIndex: number): ActiveWorkout => {
  const item = workout.items[itemIndex];
  const last = item?.sets.at(-1);
  if (!item || !last) return workout;
  return replaceItem(workout, itemIndex, {
    ...item,
    sets: [...item.sets, { ...last, rpe: null, isDone: false }],
  });
};

export const goTo = (workout: ActiveWorkout, index: number): ActiveWorkout =>
  index < 0 || index >= workout.items.length ? workout : { ...workout, current: index, rest: null };

export const skipRest = (workout: ActiveWorkout): ActiveWorkout => ({ ...workout, rest: null });

export const extendRest = (workout: ActiveWorkout, seconds: number): ActiveWorkout =>
  workout.rest
    ? {
        ...workout,
        rest: {
          endsAt: workout.rest.endsAt + seconds * 1000,
          seconds: workout.rest.seconds + seconds,
        },
      }
    : workout;

/**
 * "This hurts": sets already done stay with the original exercise and carry the pain flag; the
 * remaining sets move to `substituteId`, which remembers the planned exercise it replaced. A swap
 * only ever happens because of pain, so `swapped_from_id` on a log also means "that one hurt".
 */
export const swapExercise = (
  workout: ActiveWorkout,
  itemIndex: number,
  substituteId: string,
): ActiveWorkout => {
  const item = workout.items[itemIndex];
  if (!item) return workout;
  const done = item.sets.filter((set) => set.isDone);
  const remaining = Math.max(1, item.sets.length - done.length);
  const substitute: ActiveItem = {
    ...item,
    exerciseId: substituteId,
    swappedFromId: item.swappedFromId ?? item.exerciseId,
    sets: freshSets(remaining, item.target, substituteId),
    hasPain: false,
  };
  const replaced =
    done.length > 0 ? [{ ...item, sets: done, hasPain: true }, substitute] : [substitute];
  return {
    ...workout,
    rest: null,
    current: itemIndex + replaced.length - 1,
    items: [
      ...workout.items.slice(0, itemIndex),
      ...replaced,
      ...workout.items.slice(itemIndex + 1),
    ],
  };
};

/** "This hurts" without a swap: the exercise keeps going but its sets are logged with pain. */
export const flagPain = (workout: ActiveWorkout, itemIndex: number): ActiveWorkout => {
  const item = workout.items[itemIndex];
  return item ? replaceItem(workout, itemIndex, { ...item, hasPain: true }) : workout;
};

export const countDoneSets = (workout: ActiveWorkout): number =>
  workout.items.reduce((sum, item) => sum + item.sets.filter((set) => set.isDone).length, 0);

/** The finished workout as a log: only completed sets, with pain and swap details per set. */
export const toWorkoutLog = (
  workout: ActiveWorkout,
  details: FinishDetails,
  now: number,
): WorkoutLogInput => {
  let distanceM = 0;
  const sets = workout.items.flatMap((item) => {
    const done = item.sets.filter((set) => set.isDone);
    distanceM += (item.target.distance_m ?? 0) * done.length;
    return done.map((set, index) => ({
      exercise_id: item.exerciseId,
      exercise_name: getExercise(item.exerciseId)?.name ?? item.exerciseId,
      set_number: index + 1,
      reps: set.reps,
      weight_kg: set.weight_kg,
      duration_seconds: set.duration_seconds,
      rpe: set.rpe,
      pain_flag: item.hasPain,
      swapped_from_id: item.swappedFromId,
    }));
  });
  const minutes = Math.round((now - Date.parse(workout.startedAt)) / 60_000);
  const notes = details.notes.trim();
  return {
    activity: workout.activity,
    title: workout.title,
    performed_at: workout.startedAt,
    duration_minutes: Math.min(MAX_MINUTES, Math.max(1, minutes)),
    distance_km: distanceM > 0 ? Math.round(distanceM / 10) / 100 : null,
    rpe: details.rpe,
    mood: details.mood,
    pain_flag: workout.items.some((item) => item.hasPain || item.swappedFromId !== null),
    notes: notes === '' ? null : notes,
    plan_session_id: workout.planSessionId,
    sets,
  };
};
