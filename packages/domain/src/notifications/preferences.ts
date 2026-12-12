import { z } from 'zod';

/**
 * What a push notification is about. Each kind can be switched off in Settings; the server reads
 * the same switches (`notification_prefs`) before sending anything.
 */
export const NOTIFICATION_KINDS = [
  'inactivity',
  'weekly_recap',
  'milestone',
  'plan_ready',
] as const;
export type NotificationKind = (typeof NOTIFICATION_KINDS)[number];

const hour = z.number().int().min(0).max(23);

/** The user's notification switches. Mirrors `public.notification_prefs`. */
export const notificationPrefsSchema = z.object({
  inactivity: z.boolean(),
  weekly_recap: z.boolean(),
  milestone: z.boolean(),
  plan_ready: z.boolean(),
  /** Local hour quiet time starts (inclusive). Equal start and end means no quiet hours. */
  quiet_start: hour,
  /** Local hour quiet time ends (exclusive). */
  quiet_end: hour,
});

export type NotificationPrefs = z.output<typeof notificationPrefsSchema>;

/** What a user who never opened the settings gets: everything on, quiet from 21:00 to 08:00. */
export const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = {
  inactivity: true,
  weekly_recap: true,
  milestone: true,
  plan_ready: true,
  quiet_start: 21,
  quiet_end: 8,
};

/** True when `localHour` falls in the quiet window, which may wrap past midnight. */
export const isQuietHour = (prefs: NotificationPrefs, localHour: number): boolean => {
  const { quiet_start: start, quiet_end: end } = prefs;
  if (start === end) return false;
  return start < end
    ? localHour >= start && localHour < end
    : localHour >= start || localHour < end;
};
