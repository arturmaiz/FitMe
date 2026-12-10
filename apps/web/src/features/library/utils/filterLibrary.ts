import {
  EXERCISES,
  evaluateExercise,
  hasRequiredEquipment,
  type Equipment,
  type SafetyContext,
} from '@hayde/domain';

import type { LibraryEntry, LibraryFilter } from '../model/library.types';

export interface LibraryResult {
  entries: LibraryEntry[];
  /** Matching exercises left out only because they aren't safe for the user. */
  hiddenForSafety: number;
}

const normalize = (text: string) => text.toLocaleLowerCase().trim();

/** Applies the library filters to the catalog, with a safety verdict for every exercise. */
export const filterLibrary = (
  filter: LibraryFilter,
  safety: SafetyContext,
  equipment: readonly Equipment[] | null,
): LibraryResult => {
  const query = normalize(filter.search);
  const result: LibraryResult = { entries: [], hiddenForSafety: 0 };

  for (const exercise of EXERCISES) {
    if (filter.activity && exercise.activity !== filter.activity) continue;
    if (query && !normalize(exercise.name).includes(query)) continue;
    if (filter.isMyEquipmentOnly && equipment && !hasRequiredEquipment(exercise, equipment)) {
      continue;
    }
    const verdict = evaluateExercise(exercise, safety);
    if (filter.isSafeOnly && verdict.status === 'blocked') {
      result.hiddenForSafety += 1;
      continue;
    }
    result.entries.push({ exercise, verdict });
  }
  return result;
};
