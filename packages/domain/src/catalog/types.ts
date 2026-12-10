import type { Activity, Equipment, ExperienceLevel } from '../schemas/constants.ts';
import type { LoadLevel, Measure, MovementPattern, Muscle, StressTag } from './stressTags.ts';

/**
 * One catalog exercise. The catalog in code is the single source of truth: the database seed is
 * generated from it (`scripts/seed-catalog.ts`), so IDs can never drift between app and DB.
 *
 * Text fields (name, cues, mistakes) are English content, not UI chrome; they are localized with
 * the catalog, not through `t()`.
 */
export interface Exercise {
  /** Stable snake_case ID. Never rename one: plans and logs reference it. */
  id: string;
  name: string;
  activity: Activity;
  pattern: MovementPattern;
  primaryMuscles: readonly Muscle[];
  secondaryMuscles: readonly Muscle[];
  /** Equipment the exercise cannot be done without. A mat is never required. */
  equipment: readonly Equipment[];
  difficulty: ExperienceLevel;
  load: LoadLevel;
  stressTags: readonly StressTag[];
  measure: Measure;
  /** An easier variant of the same movement, if there is one. */
  regressionId: string | null;
  /** A harder variant of the same movement, if there is one. */
  progressionId: string | null;
  cues: readonly string[];
  breathing: string;
  commonMistakes: readonly string[];
  /** Key into the exercise player's animation registry, or null for a static pose card. */
  animationKey: string | null;
  isPremium: boolean;
}
