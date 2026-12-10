/**
 * Milestone badges. The server awards them (`private.award_milestones`, run by
 * `save_workout_log`), so a badge can't be self-assigned; this list is the catalog the UI reads to
 * name them and to show the next one. The thresholds are mirrored in that SQL function: keep the
 * two in sync, and never remove or lower a threshold (awarded rows reference it).
 */
export const MILESTONE_KINDS = ['sessions', 'minutes', 'streak_weeks'] as const;
export type MilestoneKind = (typeof MILESTONE_KINDS)[number];

export const MILESTONE_THRESHOLDS = {
  /** Workouts logged. */
  sessions: [1, 10, 25, 50, 100, 250],
  /** Minutes trained (10, 25, 50 and 100 hours). */
  minutes: [600, 1500, 3000, 6000],
  /** Consecutive weeks (Monday to Sunday, in the user's timezone) with at least one workout. */
  streak_weeks: [2, 4, 8, 12, 26, 52],
} as const satisfies Record<MilestoneKind, readonly number[]>;

export const isMilestoneKind = (value: unknown): value is MilestoneKind =>
  typeof value === 'string' && (MILESTONE_KINDS as readonly string[]).includes(value);

/** The next threshold of a kind above `value`, or null once every badge of that kind is earned. */
export const nextMilestone = (kind: MilestoneKind, value: number): number | null =>
  (MILESTONE_THRESHOLDS[kind] as readonly number[]).find((threshold) => threshold > value) ?? null;
