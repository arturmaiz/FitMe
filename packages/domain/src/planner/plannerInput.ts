import type { MovementPattern } from '../catalog/stressTags.ts';
import type { Tier } from '../entitlements/tiers.ts';
import type { SafetyContext } from '../safety/evaluateExercise.ts';
import type { Activity, Equipment, ExperienceLevel, PrimaryGoal } from '../schemas/constants.ts';

/** Everything a planner (rules or AI) needs to design a week. */
export interface PlannerInput {
  goal: PrimaryGoal;
  daysPerWeek: number;
  minutesPerSession: number;
  equipment: readonly Equipment[];
  activities: readonly Activity[];
  experience: ExperienceLevel;
  tier: Tier;
  safety: SafetyContext;
  /** Rotates exercise choices so consecutive plans (and A/B sessions) differ. */
  variant: number;
  /** Movement patterns the user recently reported pain in; the plan leaves them out. */
  avoidPatterns?: readonly MovementPattern[];
}

/** Sessions per week: the goal's days, capped so the week always keeps a rest day. */
export const sessionsPerWeek = (daysPerWeek: number): number =>
  Math.min(Math.max(Math.round(daysPerWeek), 1), 6);

const LEVEL_RANK: Readonly<Record<ExperienceLevel, number>> = {
  beginner: 0,
  intermediate: 1,
  advanced: 2,
};

export const levelRank = (level: ExperienceLevel): number => LEVEL_RANK[level];

/** The hardest RPE a session may target: capped in conservative mode and for beginners. */
export const maxRpeFor = (experience: ExperienceLevel, isConservative: boolean): number => {
  if (isConservative) return 6;
  return experience === 'beginner' ? 8 : 9;
};
