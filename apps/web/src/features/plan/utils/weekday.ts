/** 1 January 2024 was a Monday, so day `n` (1 = Monday) is 2024-01-0n. */
const weekdayDate = (day: number) => new Date(Date.UTC(2024, 0, day));

const LONG = new Intl.DateTimeFormat(undefined, { weekday: 'long', timeZone: 'UTC' });
const SHORT = new Intl.DateTimeFormat(undefined, { weekday: 'short', timeZone: 'UTC' });

/** Localized weekday name for an ISO weekday (1 = Monday … 7 = Sunday). */
export const weekdayName = (day: number, style: 'long' | 'short' = 'long'): string =>
  (style === 'long' ? LONG : SHORT).format(weekdayDate(day));

/** Today's ISO weekday in the user's local time. */
export const todayWeekday = (): number => ((new Date().getDay() + 6) % 7) + 1;

export const WEEK: readonly number[] = [1, 2, 3, 4, 5, 6, 7];
