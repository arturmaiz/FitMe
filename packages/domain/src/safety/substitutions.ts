import { EXERCISES, hasRequiredEquipment, regressionChain } from '../catalog/catalog.ts';
import { loadRank } from './contraindications.ts';
import { evaluateExercise, protectedRegions, type SafetyContext } from './evaluateExercise.ts';

import type { Exercise } from '../catalog/types.ts';
import type { BodyRegion, Equipment } from '../schemas/constants.ts';

export type SwapMatch = 'regression' | 'same_pattern' | 'same_muscles';

export interface Substitute {
  exercise: Exercise;
  match: SwapMatch;
  /** Injured regions the original exercise loads and this one spares; drives "protects your …". */
  protects: BodyRegion[];
}

export interface SubstituteOptions {
  /** Equipment the user has. Omit to ignore equipment. */
  equipment?: readonly Equipment[];
  /** Restrict candidates, e.g. to the user's tier. Omit to consider the whole catalog. */
  candidates?: readonly Exercise[];
  limit?: number;
}

const MATCH_RANK: Readonly<Record<SwapMatch, number>> = {
  regression: 0,
  same_pattern: 1,
  same_muscles: 2,
};

const muscleOverlap = (a: Exercise, b: Exercise): number =>
  a.primaryMuscles.filter((muscle) => b.primaryMuscles.includes(muscle)).length;

const matchOf = (original: Exercise, candidate: Exercise, regressions: Set<string>) => {
  if (regressions.has(candidate.id)) return 'regression';
  if (candidate.pattern === original.pattern) return 'same_pattern';
  if (muscleOverlap(original, candidate) > 0) return 'same_muscles';
  return null;
};

/**
 * Safe alternatives to `original`, best first: its own regressions, then the same movement
 * pattern, then exercises for the same muscles. Used for injury swaps in plans and for the
 * in-workout "this hurts" button, so every candidate passes the safety engine, and only
 * regressions may still load an injured region the original loads.
 */
export const findSubstitutes = (
  original: Exercise,
  context: SafetyContext,
  { equipment, candidates = EXERCISES, limit = 3 }: SubstituteOptions = {},
): Substitute[] => {
  const originalRegions = protectedRegions(evaluateExercise(original, context));
  const chain = regressionChain(original);
  const regressions = new Set(chain.map((exercise) => exercise.id));
  const chainOrder = new Map(chain.map((exercise, index) => [exercise.id, index]));

  const scored: (Substitute & { score: number[] })[] = [];
  for (const candidate of candidates) {
    if (candidate.id === original.id) continue;
    if (equipment && !hasRequiredEquipment(candidate, equipment)) continue;
    const match = matchOf(original, candidate, regressions);
    if (!match) continue;
    const verdict = evaluateExercise(candidate, context);
    if (verdict.status === 'blocked') continue;
    const stillLoaded = new Set(protectedRegions(verdict));
    const protects = originalRegions.filter((region) => !stillLoaded.has(region));
    // Only a lighter variant of the same movement may still load the injured region.
    if (match !== 'regression' && protects.length < originalRegions.length) continue;
    scored.push({
      exercise: candidate,
      match,
      protects,
      score: [
        MATCH_RANK[match],
        chainOrder.get(candidate.id) ?? 0,
        verdict.status === 'caution' ? 1 : 0,
        candidate.activity === original.activity ? 0 : 1,
        -muscleOverlap(original, candidate),
        loadRank(candidate.load),
      ],
    });
  }

  const compare = (a: number[], b: number[]): number => {
    for (const [index, value] of a.entries()) {
      const diff = value - (b[index] ?? 0);
      if (diff !== 0) return diff;
    }
    return 0;
  };

  return scored
    .sort((a, b) => compare(a.score, b.score))
    .slice(0, limit)
    .map(({ exercise, match, protects }) => ({ exercise, match, protects }));
};
