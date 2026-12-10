import type { StackedBar } from '@design/charts/StackedBarChart';
import { parseIsoDate } from '@shared/utils/format/date';

import { addDays, daysBetween, weekStart } from './progressDates';
import { formatShortDate } from './progressFormat';

import type { DailyTotal } from '../api/progress.api';

interface WeekBar extends StackedBar {
  values: Record<string, number>;
}

/** Minutes per activity for each week of the range, oldest first, empty weeks included. */
export const buildWeeklyBars = (
  rows: readonly DailyTotal[],
  start: string,
  end: string,
): StackedBar[] => {
  const first = weekStart(start);
  const count = Math.floor(daysBetween(first, end) / 7) + 1;
  const weeks = Array.from({ length: count }, (_, index): WeekBar => {
    const monday = addDays(first, index * 7);
    return {
      key: monday,
      label: formatShortDate(parseIsoDate(monday)),
      values: {},
    };
  });
  for (const row of rows) {
    const week = weeks[Math.floor(daysBetween(first, row.day) / 7)];
    if (week) week.values[row.activity] = (week.values[row.activity] ?? 0) + row.minutes;
  }
  return weeks;
};
