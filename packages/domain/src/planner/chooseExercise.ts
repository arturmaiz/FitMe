import { getExercise } from '../catalog/catalog.ts';
import { loadRank } from '../safety/contraindications.ts';
import { findSubstitutes } from '../safety/substitutions.ts';
import { levelRank, type PlannerInput } from './plannerInput.ts';

import type { Exercise } from '../catalog/types.ts';
import type { PlannerAllowlist } from './allowlist.ts';
import type { StrengthSlot } from './templates/strengthBlueprints.ts';

export interface PickContext {
  input: PlannerInput;
  allowlist: PlannerAllowlist;
  /** Exercises already in the session, so a session never repeats one. */
  used: Set<string>;
}

export interface Pick {
  exercise: Exercise;
  /** The exercise the user would have got without their injuries, when it was swapped out. */
  swappedFrom: Exercise | null;
  isCaution: boolean;
}

const inPool = (context: PickContext, exercise: Exercise) =>
  context.allowlist.pool.some((candidate) => candidate.id === exercise.id);

/**
 * Turns the ideal choice into a safe one: kept when allowed; otherwise (or when it only passes
 * with caution) replaced by the best safe substitute among `fits`, recording the swap.
 */
export const resolveIdeal = (
  ideal: Exercise,
  context: PickContext,
  fits: (exercise: Exercise) => boolean,
): Pick | null => {
  const { allowlist, input, used } = context;
  const isAllowed = allowlist.allowedIds.has(ideal.id);
  const isCaution = allowlist.cautionIds.has(ideal.id);
  if (isAllowed && !isCaution) return { exercise: ideal, swappedFrom: null, isCaution: false };

  const candidates = allowlist.allowed.filter(
    (exercise) => !used.has(exercise.id) && fits(exercise),
  );
  const [best] = findSubstitutes(ideal, input.safety, { candidates, limit: 1 });
  if (best && (!isAllowed || best.protects.length > 0)) {
    return {
      exercise: best.exercise,
      swappedFrom: ideal,
      isCaution: allowlist.cautionIds.has(best.exercise.id),
    };
  }
  return isAllowed ? { exercise: ideal, swappedFrom: null, isCaution: true } : null;
};

const difficultyGap = (exercise: Exercise, input: PlannerInput) =>
  Math.abs(levelRank(exercise.difficulty) - levelRank(input.experience));

/** Fills a strength slot, rotating between the three best fits so A/B sessions differ. */
export const pickForSlot = (
  slot: StrengthSlot,
  context: PickContext,
  rotation: number,
): Pick | null => {
  const fits = (exercise: Exercise) =>
    exercise.activity === 'strength' &&
    slot.patterns.includes(exercise.pattern) &&
    (!slot.muscles || exercise.primaryMuscles.some((muscle) => slot.muscles?.includes(muscle)));
  // Best pattern first, then the closest difficulty; past beginner level, loaded variants first.
  const loadOrder = context.input.experience === 'beginner' ? 0 : -1;
  const byRank = (a: Exercise, b: Exercise) =>
    slot.patterns.indexOf(a.pattern) - slot.patterns.indexOf(b.pattern) ||
    difficultyGap(a, context.input) - difficultyGap(b, context.input) ||
    loadOrder * (loadRank(a.load) - loadRank(b.load));

  const ideals = context.allowlist.pool
    .filter((exercise) => fits(exercise) && !context.used.has(exercise.id))
    .sort(byRank);
  const ideal = ideals[rotation % Math.min(3, Math.max(ideals.length, 1))];
  if (ideal) {
    // Same slot first; if injuries rule the whole slot out, any strength exercise that trains the
    // same muscles (e.g. a glute bridge for a squat with a bad knee), with the swap explained.
    const pick =
      resolveIdeal(ideal, context, fits) ??
      resolveIdeal(ideal, context, (exercise) => exercise.activity === 'strength');
    if (pick) return pick;
  }
  const fallback = context.allowlist.allowed
    .filter((exercise) => fits(exercise) && !context.used.has(exercise.id))
    .sort(byRank)[0];
  return fallback
    ? {
        exercise: fallback,
        swappedFrom: null,
        isCaution: context.allowlist.cautionIds.has(fallback.id),
      }
    : null;
};

/** The first exercise of `ids` that is allowed and unused, without swap notes (warm-ups, cool-downs). */
export const pickFirstAllowed = (ids: readonly string[], context: PickContext): Pick | null => {
  for (const id of ids) {
    const exercise = getExercise(id);
    if (!exercise || context.used.has(id) || !context.allowlist.allowedIds.has(id)) continue;
    return { exercise, swappedFrom: null, isCaution: context.allowlist.cautionIds.has(id) };
  }
  return null;
};

/** Preferred exercises in order, each made safe (swapped when blocked). */
export const pickPreferred = (ids: readonly string[], context: PickContext): Pick[] => {
  const picks: Pick[] = [];
  for (const id of ids) {
    const ideal = getExercise(id);
    if (!ideal || context.used.has(id) || !inPool(context, ideal)) continue;
    const pick = resolveIdeal(ideal, context, (exercise) => exercise.activity === ideal.activity);
    if (!pick || context.used.has(pick.exercise.id)) continue;
    context.used.add(pick.exercise.id);
    picks.push(pick);
  }
  return picks;
};
