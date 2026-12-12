import { isQuietHour, type NotificationKind, type NotificationPrefs } from './preferences.ts';

/** Days without a workout after which a nudge goes out; 14 is the gentle "welcome back". */
export const INACTIVITY_LEVELS = [3, 7, 14] as const;
export type InactivityLevel = (typeof INACTIVITY_LEVELS)[number];

/** After this many days the nudges stop; the user has clearly stepped away. */
export const INACTIVITY_GIVE_UP_DAYS = 30;

/** Nudges and the weekly recap go out in the early evening, local time. */
export const EVENING_HOURS = { from: 18, to: 21 } as const;

/** ISO weekday the weekly recap goes out on (7 = Sunday, the last day of a Monday week). */
export const RECAP_WEEKDAY = 7;

/** At most this many notifications per local day; celebrations may use the second slot. */
export const DAILY_NOTIFICATION_CAP = 2;

/** What the server knows about a user at the moment of an hourly run. */
export interface NotificationFacts {
  /** Local time in the user's timezone. */
  localHour: number;
  /** ISO weekday, 1 = Monday … 7 = Sunday. */
  localWeekday: number;
  /** Local date, `YYYY-MM-DD`. */
  localDate: string;
  /** Whole local days since the last workout, or since the plan started when there is none. */
  idleDays: number | null;
  /** Local date the idle count runs from, so each stretch of inactivity is nudged once a level. */
  idleSince: string | null;
  /** Workouts and minutes in the current Monday-to-Sunday week. */
  weekSessions: number;
  weekMinutes: number;
  /** A badge earned recently and not yet celebrated. */
  milestone: { id: string; kind: string; threshold: number } | null;
  /** A plan the cron built (block renewal) that the user hasn't been told about. */
  readyPlanId: string | null;
  /** Notifications already sent today, local time. */
  sentToday: number;
  /** Dedupe keys sent recently. */
  recentKeys: readonly string[];
  prefs: NotificationPrefs;
}

export type NotificationChoice =
  | { kind: 'plan_ready'; dedupeKey: string; planId: string }
  | {
      kind: 'milestone';
      dedupeKey: string;
      milestoneId: string;
      milestoneKind: string;
      threshold: number;
    }
  | { kind: 'weekly_recap'; dedupeKey: string; sessions: number; minutes: number }
  | { kind: 'inactivity'; dedupeKey: string; level: InactivityLevel; days: number };

const isEvening = (hour: number): boolean => hour >= EVENING_HOURS.from && hour < EVENING_HOURS.to;

/** The highest nudge level reached after `days` idle days, if any. */
export const inactivityLevel = (days: number): InactivityLevel | null =>
  INACTIVITY_LEVELS.filter((level) => days >= level).at(-1) ?? null;

/**
 * Picks the one notification (if any) a user should get in this hourly run. Pure, so the same
 * rules can be reasoned about without a database:
 *
 * - nothing during quiet hours, nothing for a switched-off kind, nothing already sent (dedupe key);
 * - at most one per run and `DAILY_NOTIFICATION_CAP` per local day; nudges and the recap only
 *   when nothing else went out that day, so a celebration never stacks with a nag;
 * - priority: a new plan, a badge, the Sunday recap, then an inactivity nudge.
 */
export const chooseNotification = (facts: NotificationFacts): NotificationChoice | null => {
  const { prefs } = facts;
  if (isQuietHour(prefs, facts.localHour)) return null;
  if (facts.sentToday >= DAILY_NOTIFICATION_CAP) return null;

  const isNew = (key: string): boolean => !facts.recentKeys.includes(key);
  const isOn = (kind: NotificationKind): boolean => prefs[kind];

  if (facts.readyPlanId && isOn('plan_ready')) {
    const dedupeKey = `plan_ready:${facts.readyPlanId}`;
    if (isNew(dedupeKey)) return { kind: 'plan_ready', dedupeKey, planId: facts.readyPlanId };
  }

  if (facts.milestone && isOn('milestone')) {
    const dedupeKey = `milestone:${facts.milestone.id}`;
    if (isNew(dedupeKey)) {
      return {
        kind: 'milestone',
        dedupeKey,
        milestoneId: facts.milestone.id,
        milestoneKind: facts.milestone.kind,
        threshold: facts.milestone.threshold,
      };
    }
  }

  if (facts.sentToday > 0 || !isEvening(facts.localHour)) return null;

  if (facts.localWeekday === RECAP_WEEKDAY && facts.weekSessions > 0 && isOn('weekly_recap')) {
    const dedupeKey = `weekly_recap:${facts.localDate}`;
    if (isNew(dedupeKey)) {
      return {
        kind: 'weekly_recap',
        dedupeKey,
        sessions: facts.weekSessions,
        minutes: facts.weekMinutes,
      };
    }
  }

  if (facts.idleDays !== null && facts.idleSince !== null && isOn('inactivity')) {
    if (facts.idleDays > INACTIVITY_GIVE_UP_DAYS) return null;
    const level = inactivityLevel(facts.idleDays);
    if (level === null) return null;
    const dedupeKey = `inactivity:${String(level)}:${facts.idleSince}`;
    if (isNew(dedupeKey)) return { kind: 'inactivity', dedupeKey, level, days: facts.idleDays };
  }

  return null;
};
