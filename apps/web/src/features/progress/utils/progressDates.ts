import { parseIsoDate, toIsoDate } from '@shared/utils/format/date';

const DAY_MS = 86_400_000;

export const addDays = (isoDate: string, days: number): string => {
  const date = parseIsoDate(isoDate);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
};

/** Monday of the week containing `isoDate`. Weeks run Monday to Sunday, as on the server. */
export const weekStart = (isoDate: string): string => {
  const date = parseIsoDate(isoDate);
  return addDays(isoDate, -((date.getDay() + 6) % 7));
};

export const daysBetween = (from: string, to: string): number =>
  Math.round((parseIsoDate(to).getTime() - parseIsoDate(from).getTime()) / DAY_MS);

/**
 * First and last day of a range ending today. The server buckets days in the profile timezone;
 * the device's is the same for nearly everyone, and a mismatch only shifts an edge day.
 */
export const rangeBounds = (days: number, today: string): { start: string; end: string } => ({
  start: addDays(today, -(days - 1)),
  end: today,
});
