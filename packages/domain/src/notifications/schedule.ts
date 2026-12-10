import { isQuietHour, type NotificationKind, type NotificationPrefs } from './prefs.ts';

import type { MilestoneKind } from '../progress/milestones.ts';

/** At most this many notifications per user in any 24 hours. */
export const DAILY_NOTIFICATION_CAP = 2;
/** At most this many in any 7 days, by frequency. */
export const WEEKLY_NOTIFICATION_CAP = { normal: 6, low: 3 } as const;
/** Inactivity nudges, in days without training. `low` skips the first one. */
export const INACTIVITY_STAGES = { normal: [3, 7, 14], low: [7, 14] } as const;
/** After this long without training the nudges stop: the user has clearly decided. */
export const INACTIVITY_MAX_DAYS = 45;

/** What the send-notifications cron knows about one user at the current hour. */
export interface NotificationCandidate {
  /** The user's local date (YYYY-MM-DD), hour (0–23) and ISO weekday (1 = Monday, 7 = Sunday). */
  localDate: string;
  localHour: number;
  isoWeekday: number;
  /** Monday of the current local week (YYYY-MM-DD). */
  weekStart: string;
  prefs: NotificationPrefs;
  /** Local date of the latest workout, or of onboarding for someone who has not trained yet. */
  lastActiveDate: string | null;
  weekSessions: number;
  weekMinutes: number;
  /** Notifications already sent in the last 24 hours and 7 days. */
  sentLast24h: number;
  sentLast7d: number;
  /** The oldest recent badge not announced yet. */
  milestone: { id: string; kind: MilestoneKind; threshold: number } | null;
  /** A plan the cron built (block renewal) that was not announced yet. */
  renewedPlanId: string | null;
}

export type NotificationMessage =
  | { type: 'inactivity'; days: number }
  | { type: 'weekly_recap'; sessions: number; minutes: number }
  | { type: 'milestone'; kind: MilestoneKind; threshold: number }
  | { type: 'plan_ready' };

export interface PlannedNotification {
  kind: NotificationKind;
  /** Unique per user in `notification_log`, so a message is never sent twice. */
  dedupeKey: string;
  message: NotificationMessage;
}

const DAY_MS = 86_400_000;

/** Whole days from one YYYY-MM-DD date to another. */
export const daysBetween = (from: string, to: string): number =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);

const inactivityNudge = (candidate: NotificationCandidate): PlannedNotification | null => {
  const { lastActiveDate, localDate, prefs } = candidate;
  if (!lastActiveDate) return null;
  const days = daysBetween(lastActiveDate, localDate);
  if (days > INACTIVITY_MAX_DAYS) return null;
  // The latest stage reached, so a day lost to the caps is caught up the next day.
  const stage = [...INACTIVITY_STAGES[prefs.frequency]].reverse().find((value) => days >= value);
  if (stage === undefined) return null;
  return {
    kind: 'inactivity',
    dedupeKey: `inactivity_${stage}:${lastActiveDate}`,
    message: { type: 'inactivity', days: stage },
  };
};

/**
 * The notifications a user may get this hour, most important first. The cron sends the first one
 * whose dedupe key is new, so at most one per user per run. Celebrations go out at any hour
 * outside the quiet window; nudges and the recap only at the user's reminder hour.
 */
export const planNotifications = (candidate: NotificationCandidate): PlannedNotification[] => {
  const { prefs, localHour } = candidate;
  if (isQuietHour(localHour, prefs.quiet_start, prefs.quiet_end)) return [];
  if (candidate.sentLast24h >= DAILY_NOTIFICATION_CAP) return [];
  if (candidate.sentLast7d >= WEEKLY_NOTIFICATION_CAP[prefs.frequency]) return [];

  const planned: PlannedNotification[] = [];
  if (prefs.plan_ready && candidate.renewedPlanId) {
    planned.push({
      kind: 'plan_ready',
      dedupeKey: `plan_ready:${candidate.renewedPlanId}`,
      message: { type: 'plan_ready' },
    });
  }
  if (prefs.milestone && candidate.milestone) {
    const { id, kind, threshold } = candidate.milestone;
    planned.push({
      kind: 'milestone',
      dedupeKey: `milestone:${id}`,
      message: { type: 'milestone', kind, threshold },
    });
  }
  if (localHour !== prefs.reminder_hour) return planned;

  const nudge = prefs.inactivity ? inactivityNudge(candidate) : null;
  if (nudge) planned.push(nudge);
  if (prefs.weekly_recap && candidate.isoWeekday === 7 && candidate.weekSessions > 0) {
    planned.push({
      kind: 'weekly_recap',
      dedupeKey: `weekly_recap:${candidate.weekStart}`,
      message: {
        type: 'weekly_recap',
        sessions: candidate.weekSessions,
        minutes: candidate.weekMinutes,
      },
    });
  }
  return planned;
};
