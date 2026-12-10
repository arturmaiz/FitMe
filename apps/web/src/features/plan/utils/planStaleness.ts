import { evaluateExercise, getExercise, type SafetyContext } from '@hayde/domain';

import type { ActivePlan } from '../model/plan.types';

/** Exercises in the plan that the user's current injuries now block. */
export const countNowBlocked = (plan: ActivePlan, safety: SafetyContext): number =>
  plan.sessions
    .flatMap((session) => session.items)
    .filter((item) => {
      const exercise = getExercise(item.exercise_id);
      return exercise ? evaluateExercise(exercise, safety).status === 'blocked' : false;
    }).length;
