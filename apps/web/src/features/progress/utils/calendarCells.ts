import type { HeatCell } from '@design/charts/CalendarHeatmap';
import type { HeatLevel } from '@design/tokens';
import { t } from '@shared/i18n/t';
import { parseIsoDate } from '@shared/utils/format/date';

import { CALENDAR_MINUTE_STEPS } from '../model/progress.constants';
import { addDays, daysBetween, weekStart } from './progressDates';
import { formatLongDate, formatMin, formatMonth, tCount } from './progressFormat';

import type { DailyTotal } from '../api/progress.api';

export interface DayTotal {
  date: string;
  sessions: number;
  minutes: number;
}

/** Sums the per-activity rows into one total per day. */
export const totalsByDay = (rows: readonly DailyTotal[]): Map<string, DayTotal> => {
  const days = new Map<string, DayTotal>();
  for (const row of rows) {
    const day = days.get(row.day) ?? { date: row.day, sessions: 0, minutes: 0 };
    day.sessions += row.sessions;
    day.minutes += row.minutes;
    days.set(row.day, day);
  }
  return days;
};

const levelFor = (day: DayTotal | undefined): HeatLevel => {
  if (!day || day.sessions === 0) return 0;
  const step = CALENDAR_MINUTE_STEPS.findIndex((limit) => day.minutes < limit);
  return (step === -1 ? 5 : step + 1) as HeatLevel;
};

const describe = (day: DayTotal | undefined): string =>
  day
    ? tCount('progress.calendar.cell', day.sessions, { minutes: formatMin(day.minutes) })
    : t('progress.calendar.rest');

/** Week columns (Monday first) from the range start's week to today's, plus month labels. */
export const buildCalendar = (days: ReadonlyMap<string, DayTotal>, start: string, end: string) => {
  const first = weekStart(start);
  const weekCount = Math.floor(daysBetween(first, end) / 7) + 1;
  const weeks: (HeatCell | null)[][] = [];
  const monthLabels: (string | null)[] = [];
  let lastMonth = '';

  for (let week = 0; week < weekCount; week += 1) {
    const monday = addDays(first, week * 7);
    const month = monday.slice(0, 7);
    monthLabels.push(month !== lastMonth && week < weekCount - 1 ? formatMonth(monday) : null);
    lastMonth = month;
    weeks.push(
      Array.from({ length: 7 }, (_, offset) => {
        const date = addDays(monday, offset);
        if (date < start || date > end) return null;
        const day = days.get(date);
        return {
          date,
          level: levelFor(day),
          title: formatLongDate(parseIsoDate(date)),
          value: describe(day),
        };
      }),
    );
  }
  return { weeks, monthLabels };
};
