import type { PrimaryGoal } from '../schemas/constants.ts';
import type { PlanSessionDraft } from '../schemas/plan.ts';

const GOAL_PHRASE: Readonly<Record<PrimaryGoal, string>> = {
  muscle_gain: 'building muscle with progressive strength work',
  fat_loss: 'burning energy with strength and conditioning',
  endurance: 'building your aerobic base',
  flexibility: 'opening up your range of motion',
  general_fitness: 'all-round fitness',
};

/**
 * The "Why this plan" text of a rule-based plan. Like catalog content it is plan data in English,
 * stored with the plan, rather than UI chrome.
 */
export const describeRulesPlan = (
  goal: PrimaryGoal,
  sessions: readonly PlanSessionDraft[],
  options: { swapCount: number; isConservative: boolean },
): string => {
  const titles = [...new Set(sessions.map((session) => session.title.replace(/ [ABC]$/, '')))];
  const parts = [
    `${String(sessions.length)} sessions a week focused on ${GOAL_PHRASE[goal]}: ${titles.join(', ').toLowerCase()}.`,
    'Rest days sit between the hardest sessions so you recover.',
  ];
  if (options.swapCount > 0) {
    parts.push(
      `${String(options.swapCount)} exercise${options.swapCount === 1 ? ' was' : 's were'} swapped for safer variants to protect your injuries.`,
    );
  }
  if (options.isConservative) {
    parts.push(
      'Your health screen suggests checking with a professional, so intensity stays capped and high-impact work is left out.',
    );
  }
  return parts.join(' ');
};
