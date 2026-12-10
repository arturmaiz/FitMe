import { ACTIVITIES, type Activity } from '@hayde/domain';

import { ChartCard } from '@design/charts/ChartCard';
import { ChartLegend } from '@design/charts/ChartLegend';
import { ChartTable } from '@design/charts/ChartTable';
import { StackedBarChart } from '@design/charts/StackedBarChart';
import { ACTIVITY_CHART_SLOT, activityChartColor } from '@design/tokens';
import { t, tOption } from '@shared/i18n/t';

import { formatMin } from '../../utils/progressFormat';
import { buildWeeklyBars } from '../../utils/weeklyBars';

import type { DailyTotal } from '../../api/progress.api';

interface WeeklyMinutesChartProps {
  rows: readonly DailyTotal[];
  start: string;
  end: string;
  isRefreshing: boolean;
}

/** Activities in their fixed chart-slot order, so each keeps its colour and stack position. */
const STACK_ORDER = [...ACTIVITIES].sort((a, b) => ACTIVITY_CHART_SLOT[a] - ACTIVITY_CHART_SLOT[b]);

/** Minutes per week, stacked by activity. Only activities present in the range are listed. */
export const WeeklyMinutesChart = ({ rows, start, end, isRefreshing }: WeeklyMinutesChartProps) => {
  const bars = buildWeeklyBars(rows, start, end);
  const present = new Set(rows.map((row) => row.activity));
  const series = STACK_ORDER.filter((activity) => present.has(activity)).map(
    (activity: Activity) => ({
      key: activity,
      label: tOption('activity', activity),
      color: activityChartColor(activity),
    }),
  );
  const total = (values: Readonly<Record<string, number>>) =>
    Object.values(values).reduce((sum, value) => sum + value, 0);

  return (
    <ChartCard
      title={t('progress.weekly.title')}
      description={t('progress.weekly.description')}
      legend={series.length > 1 ? <ChartLegend items={series} /> : undefined}
      showTableLabel={t('progress.showTable')}
      showChartLabel={t('progress.showChart')}
      isRefreshing={isRefreshing}
      table={
        <ChartTable
          caption={t('progress.weekly.title')}
          columns={[
            t('progress.col.week'),
            ...series.map((item) => item.label),
            t('progress.total'),
          ]}
          rows={[...bars]
            .reverse()
            .map((bar) => [
              bar.label,
              ...series.map((item) => formatMin(bar.values[item.key] ?? 0)),
              formatMin(total(bar.values)),
            ])}
        />
      }
    >
      <StackedBarChart
        label={t('progress.weekly.label')}
        bars={bars}
        series={series}
        formatValue={formatMin}
        totalLabel={t('progress.total')}
      />
    </ChartCard>
  );
};
