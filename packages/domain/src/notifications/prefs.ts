import { z } from 'zod';

/** Notification types the user can switch on or off one by one. */
export const NOTIFICATION_KINDS = [
  'inactivity',
  'weekly_recap',
  'milestone',
  'plan_ready',
] as const;
export type NotificationKind = (typeof NOTIFICATION_KINDS)[number];

/** `low` sends only the important nudges and lowers the weekly cap. */
export const NOTIFICATION_FREQUENCIES = ['normal', 'low'] as const;
export type NotificationFrequency = (typeof NOTIFICATION_FREQUENCIES)[number];

const hour = z.number().int().min(0).max(23);

/** Mirrors `public.notification_prefs` and its check constraints. Hours are local to the user. */
export const notificationPrefsSchema = z.object({
  inactivity: z.boolean(),
  weekly_recap: z.boolean(),
  milestone: z.boolean(),
  plan_ready: z.boolean(),
  /** Nothing is sent from `quiet_start` up to (not including) `quiet_end`. Equal means none. */
  quiet_start: hour,
  quiet_end: hour,
  /** Nudges and the weekly recap go out at this hour. */
  reminder_hour: hour,
  frequency: z.enum(NOTIFICATION_FREQUENCIES),
});

export type NotificationPrefs = z.output<typeof notificationPrefsSchema>;

/** What a user without a saved row gets; the SQL column defaults match. */
export const DEFAULT_NOTIFICATION_PREFS: NotificationPrefs = {
  inactivity: true,
  weekly_recap: true,
  milestone: true,
  plan_ready: true,
  quiet_start: 21,
  quiet_end: 8,
  reminder_hour: 18,
  frequency: 'normal',
};

/** True when `hour` falls in the quiet window, which may wrap past midnight (21 → 8). */
export const isQuietHour = (hour: number, start: number, end: number): boolean => {
  if (start === end) return false;
  return start < end ? hour >= start && hour < end : hour >= start || hour < end;
};

/** What the settings form saves: the reminder hour must fall outside the quiet window. */
export const notificationPrefsInputSchema = notificationPrefsSchema.refine(
  (prefs) => !isQuietHour(prefs.reminder_hour, prefs.quiet_start, prefs.quiet_end),
  { path: ['reminder_hour'], error: 'reminder_in_quiet_hours' },
);
