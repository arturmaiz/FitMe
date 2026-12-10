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
} as const satisfies Record<string, readonly Tier[]>;

export type Feature = keyof typeof FEATURES;

export const hasFeature = (tier: Tier, feature: Feature): boolean =>
  (FEATURES[feature] as readonly Tier[]).includes(tier);

/** AI plan generations a premium user may start in any rolling 30 days. */
export const AI_PLANS_PER_MONTH = 4;

/** Plan generations (any planner) a user may start in any rolling 24 hours; abuse protection. */
export const PLAN_JOBS_PER_DAY = 10;
