import type { Tier } from './tiers.ts';

/**
 * The one feature matrix, read by the UI (to mirror) and the Edge Functions (to enforce). Safety
 * features are deliberately absent: every tier gets the full safety filter.
 */
export const FEATURES = {
  /** Plans designed by Claude; Free plans come from the rule-based planner. */
  ai_plans: ['premium'],
  /** The whole exercise catalog, not just the core library. */
  full_library: ['premium'],
  /**
   * 1RM trends, PRs, running pace and the muscle heatmap. Basic progress (streak, calendar,
   * minutes, body weight) is free. Mirrored in the `progress_*` RPCs, which enforce it.
   */
  advanced_analytics: ['premium'],
  /**
   * Nutrition beyond logging and daily targets: barcode lookups, saved meals and recipes,
   * training-day targets, weekly trends and nutrition in the coach. Logging and daily targets are
   * free. Enforced by RLS on `meals`, recipe rows and `nutrition_settings.training_day_carbs`, by
   * `nutrition_trends()` and by the `food-barcode` function.
   */
  nutrition_advanced: ['premium'],
  /**
   * The full AI coach: chat beyond the weekly allowance (up to a fair-use cap) and proactive
   * outreach. Free users get COACH_FREE_MESSAGES_PER_WEEK messages and the weekly check-in.
   * Enforced by the coach-chat and coach-checkin functions.
   */
  ai_coach: ['premium'],
  /** Plan changes the coach proposes and the trainee approves. Enforced by both coach functions. */
  coach_plan_changes: ['premium'],
} as const satisfies Record<string, readonly Tier[]>;

export type Feature = keyof typeof FEATURES;

export const hasFeature = (tier: Tier, feature: Feature): boolean =>
  (FEATURES[feature] as readonly Tier[]).includes(tier);

/** AI plan generations a premium user may start in any rolling 30 days. */
export const AI_PLANS_PER_MONTH = 4;

/** Coach chat messages a Free user may send in any rolling 7 days. */
export const COACH_FREE_MESSAGES_PER_WEEK = 5;

/** Fair-use cap on coach chat messages for premium users, in any rolling 24 hours. */
export const COACH_MESSAGES_PER_DAY = 60;

/** Plan generations (any planner) a user may start in any rolling 24 hours; abuse protection. */
export const PLAN_JOBS_PER_DAY = 10;
