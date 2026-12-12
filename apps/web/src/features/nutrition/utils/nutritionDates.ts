import { parseIsoDate, toIsoDate } from '@shared/utils/format/date';

/** The ISO date `days` after `day` (negative goes back). */
export const addDays = (day: string, days: number): string => {
  const date = parseIsoDate(day);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
};

/** ISO weekday of a date: 1 = Monday … 7 = Sunday, the same numbering as plan sessions. */
export const isoWeekday = (day: string): number => ((parseIsoDate(day).getDay() + 6) % 7) + 1;

/** The Monday of the week holding `day`. */
export const weekStart = (day: string): string => addDays(day, 1 - isoWeekday(day));

const WEEKDAY_SHORT = new Intl.DateTimeFormat('en', { weekday: 'short' });
const DAY_LONG = new Intl.DateTimeFormat('en', { weekday: 'long', day: 'numeric', month: 'long' });

export const shortWeekday = (day: string): string => WEEKDAY_SHORT.format(parseIsoDate(day));
export const longDay = (day: string): string => DAY_LONG.format(parseIsoDate(day));
export const dayOfMonth = (day: string): number => parseIsoDate(day).getDate();
