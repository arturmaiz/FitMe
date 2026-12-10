import { useMemo } from 'react';

import {
  BODY_REGIONS,
  EQUIPMENT,
  healthScreenAnswersSchema,
  isConservativeMode,
  pickOption,
  type Equipment,
  type SafetyCondition,
  type SafetyContext,
  SEVERITIES,
} from '@hayde/domain';

import { useGoals } from '@features/goals';
import { useHealthConditions } from '@features/injuries';
import { useProfile } from '@features/profile';

export interface LibraryContext {
  safety: SafetyContext;
  /** Equipment from the active goal, or null when there is no active goal. */
  equipment: Equipment[] | null;
  isPending: boolean;
  error: Error | null;
}

/**
 * The signed-in user's safety context (active injuries and conservative mode) and equipment,
 * built from their stored profile, injuries and goal. Same inputs the planner will use.
 */
export const useSafetyContext = (): LibraryContext => {
  const profile = useProfile();
  const conditions = useHealthConditions();
  const goals = useGoals();

  const safety = useMemo<SafetyContext>(() => {
    const active: SafetyCondition[] = [];
    for (const condition of conditions.data ?? []) {
      if (!condition.is_active) continue;
      const region = pickOption(BODY_REGIONS, condition.body_region);
      const severity = pickOption(SEVERITIES, condition.severity);
      if (region && severity) active.push({ region, severity });
    }
    const answers = healthScreenAnswersSchema.safeParse(profile.data?.parq_answers);
    return {
      conditions: active,
      isConservative: isConservativeMode(answers.success ? answers.data : null),
    };
  }, [conditions.data, profile.data]);

  const equipment = useMemo(() => {
    const goal = goals.data?.find((candidate) => candidate.is_active);
    if (!goal) return null;
    return goal.equipment.flatMap((item) => pickOption(EQUIPMENT, item) ?? []);
  }, [goals.data]);

  return {
    safety,
    equipment,
    isPending: profile.isPending || conditions.isPending || goals.isPending,
    error: profile.error ?? conditions.error ?? goals.error,
  };
};
