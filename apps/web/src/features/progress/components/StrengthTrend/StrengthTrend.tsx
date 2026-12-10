import { useState } from 'react';

import { ChartCard } from '@design/charts/ChartCard';
import { ChartTable } from '@design/charts/ChartTable';
import { LineChart } from '@design/charts/LineChart';
import { chartColor } from '@design/tokens';
import { t } from '@shared/i18n/t';
import { formatDate } from '@shared/utils/format/date';

import { formatKg, formatLongDate, formatShortDate } from '../../utils/progressFormat';

import type { StrengthDay } from '../../api/progress.api';

interface StrengthTrendProps {
  rows: readonly StrengthDay[];
  start: string;
  end: string;
  isRefreshing: boolean;
}

/** Exercises with data in the range, the most-trained first. */
const exerciseOptions = (rows: readonly StrengthDay[]) => {
  const counts = new Map<string, { key: string; name: string; days: number }>();
  for (const row of rows) {
    const entry = counts.get(row.exercise_key) ?? {
      key: row.exercise_key,
      name: row.exercise_name,
      days: 0,
    };
    entry.days += 1;
    counts.set(row.exercise_key, entry);
  }
  return [...counts.values()].sort((a, b) => b.days - a.days || a.name.localeCompare(b.name));
};

/** Estimated 1RM over time for one exercise at a time: one series, so no legend. */
export const StrengthTrend = ({ rows, start, end, isRefreshing }: StrengthTrendProps) => {
  const options = exerciseOptions(rows);
  const [picked, setPicked] = useState<string | null>(null);
  const selected = options.find((option) => option.key === picked) ?? options[0];
  const points = rows.filter((row) => row.exercise_key === selected?.key);

  return (
    <ChartCard
      title={t('progress.strength.title')}
      description={t('progress.strength.description')}
      showTableLabel={t('progress.showTable')}
      showChartLabel={t('progress.showChart')}
      isRefreshing={isRefreshing}
      action={
        options.length > 1 && (
          <select
            aria-label={t('progress.strength.exercise')}
            value={selected?.key}
            onChange={(event) => {
              setPicked(event.target.value);
            }}
            className="border-border bg-surface-2 min-h-9 max-w-44 rounded-lg border px-2 text-sm"
          >
            {options.map((option) => (
              <option key={option.key} value={option.key}>
                {option.name}
              </option>
            ))}
          </select>
        )
      }
      table={
        <ChartTable
          caption={t('progress.strength.tableCaption', { name: selected?.name ?? '' })}
          columns={[t('progress.col.date'), t('progress.col.e1rm'), t('progress.col.bestSet')]}
          rows={[...points]
            .reverse()
            .map((row) => [
              formatDate(row.day),
              formatKg(row.e1rm),
              t('progress.set', { weight: formatKg(row.weight_kg), reps: row.reps }),
            ])}
        />
      }
    >
      {points.length === 0 ? (
        <p className="text-content-secondary py-10 text-center text-sm">
          {t('progress.strength.empty')}
        </p>
      ) : (
        <LineChart
          label={t('progress.strength.label', { name: selected?.name ?? '' })}
          points={points.map((row) => ({ date: row.day, value: row.e1rm }))}
          start={start}
          end={end}
          formatValue={formatKg}
          formatDate={formatLongDate}
          formatTick={formatShortDate}
          color={chartColor(1)}
          hasDots={points.length < 12}
        />
      )}
    </ChartCard>
  );
};
