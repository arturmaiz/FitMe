import { t } from '@shared/i18n/t';
import { parseIsoDate } from '@shared/utils/format/date';

const SHORT_DATE = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' });
const LONG_DATE = new Intl.DateTimeFormat(undefined, {
  weekday: 'short',
  month: 'short',
  day: 'numeric',
});
const MONTH = new Intl.DateTimeFormat(undefined, { month: 'short' });
const NUMBER = new Intl.NumberFormat(undefined, { maximumFractionDigits: 1 });
const COMPACT = new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 });

export const formatNumber = (value: number): string => NUMBER.format(value);

/** Axis ticks: in full under 10,000, compact above. */
export const formatTickNumber = (value: number): string =>
  Math.abs(value) >= 10_000 ? COMPACT.format(value) : NUMBER.format(value);

export const formatShortDate = (date: Date): string => SHORT_DATE.format(date);
export const formatLongDate = (date: Date): string => LONG_DATE.format(date);
export const formatMonth = (isoDate: string): string => MONTH.format(parseIsoDate(isoDate));

export const formatKg = (value: number): string =>
  t('progress.unit.kg', { n: formatNumber(value) });
export const formatKm = (value: number): string =>
  t('progress.unit.km', { n: formatNumber(value) });
export const formatMin = (value: number): string =>
  t('progress.unit.min', { n: formatTickNumber(Math.round(value)) });

/** "45 min" below an hour, "12 h 30 min" above. */
export const formatDuration = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const rest = Math.round(minutes % 60);
  if (hours === 0) return formatMin(rest);
  return rest === 0
    ? t('progress.unit.hours', { h: formatTickNumber(hours) })
    : t('progress.unit.hoursMinutes', { h: formatTickNumber(hours), m: rest });
};

/** Pace as "5:30 /km" from seconds per km. */
export const formatPace = (secondsPerKm: number): string => {
  const minutes = Math.floor(secondsPerKm / 60);
  const seconds = Math.round(secondsPerKm % 60);
  return t('progress.unit.pace', {
    pace: `${String(minutes)}:${String(seconds).padStart(2, '0')}`,
  });
};

type CountKey =
  | 'progress.hero.weeks'
  | 'progress.hero.best'
  | 'progress.hero.sessions'
  | 'progress.calendar.description'
  | 'progress.calendar.label'
  | 'progress.calendar.cell'
  | 'progress.badges.sessionsToGo'
  | 'progress.badges.weeksToGo';

/** A counted string: the `…One` variant for exactly one, the plural otherwise. */
export const tCount = (key: CountKey, n: number, params?: Record<string, string | number>) =>
  t(n === 1 ? `${key}One` : key, { n, ...params });
