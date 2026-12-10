import { maxRpeFor } from '../plannerInput.ts';

import type { Exercise } from '../../catalog/types.ts';
import type { ExperienceLevel, PrimaryGoal } from '../../schemas/constants.ts';
import type { PlanItemDraft, PlanSection } from '../../schemas/plan.ts';

/** Main-set prescription for strength work, per goal. */
interface StrengthDose {
  sets: number;
  reps: number;
  holdSeconds: number;
  restSeconds: number;
  rpe: number;
}

const STRENGTH_DOSE: Readonly<Record<PrimaryGoal, StrengthDose>> = {
  muscle_gain: { sets: 4, reps: 10, holdSeconds: 40, restSeconds: 90, rpe: 8 },
  fat_loss: { sets: 3, reps: 12, holdSeconds: 40, restSeconds: 45, rpe: 7 },
  endurance: { sets: 3, reps: 15, holdSeconds: 45, restSeconds: 30, rpe: 7 },
  flexibility: { sets: 2, reps: 10, holdSeconds: 30, restSeconds: 45, rpe: 6 },
  general_fitness: { sets: 3, reps: 10, holdSeconds: 30, restSeconds: 60, rpe: 7 },
};

export interface DoseContext {
  goal: PrimaryGoal;
  experience: ExperienceLevel;
  isConservative: boolean;
  /** The exercise loads an injured region at a tolerated level. */
  isCaution: boolean;
}

export const CAUTION_NOTE = 'Stay in a pain-free range and stop if it hurts.';

/** Fills reps, duration or distance according to how the exercise is measured. */
export const measured = (
  exercise: Exercise,
  amounts: { reps: number; seconds: number; metres?: number },
): Pick<PlanItemDraft, 'reps' | 'duration_seconds' | 'distance_m'> => {
  switch (exercise.measure) {
    case 'reps':
      return { reps: amounts.reps, duration_seconds: null, distance_m: null };
    case 'time':
      return { reps: null, duration_seconds: amounts.seconds, distance_m: null };
    case 'distance':
      return { reps: null, duration_seconds: null, distance_m: amounts.metres ?? 1000 };
  }
};

const capRpe = (rpe: number, context: DoseContext): number =>
  Math.min(
    rpe - (context.isCaution ? 1 : 0),
    maxRpeFor(context.experience, context.isConservative),
  );

/** A main strength item for the goal, scaled down for beginners, caution and conservative mode. */
export const strengthItem = (exercise: Exercise, context: DoseContext): PlanItemDraft => {
  const dose = STRENGTH_DOSE[context.goal];
  let sets = context.experience === 'beginner' ? dose.sets - 1 : dose.sets;
  if (context.isConservative) sets = Math.min(sets, 3);
  return {
    exercise_id: exercise.id,
    section: 'main',
    sets: Math.max(sets, 2),
    ...measured(exercise, { reps: dose.reps, seconds: dose.holdSeconds }),
    rpe_target: capRpe(dose.rpe, context),
    rest_seconds: dose.restSeconds,
    notes: context.isCaution ? CAUTION_NOTE : null,
    swapped_from_id: null,
  };
};

/** Light work: warm-ups, cool-downs, flows and circuits. */
export const lightItem = (
  exercise: Exercise,
  section: PlanSection,
  dose: { sets: number; reps: number; seconds: number; rest: number; rpe: number },
  context: DoseContext,
): PlanItemDraft => ({
  exercise_id: exercise.id,
  section,
  sets: dose.sets,
  ...measured(exercise, { reps: dose.reps, seconds: dose.seconds }),
  rpe_target: capRpe(dose.rpe, context),
  rest_seconds: dose.rest,
  notes: context.isCaution ? CAUTION_NOTE : null,
  swapped_from_id: null,
});

export const WARMUP_DOSE = { sets: 1, reps: 10, seconds: 45, rest: 0, rpe: 3 };
export const COOLDOWN_DOSE = { sets: 1, reps: 8, seconds: 60, rest: 0, rpe: 2 };
