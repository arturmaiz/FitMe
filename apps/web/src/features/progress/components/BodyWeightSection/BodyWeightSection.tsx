import { ChartCard } from '@design/charts/ChartCard';
import { ChartTable } from '@design/charts/ChartTable';
import { LineChart } from '@design/charts/LineChart';
import { EmptyState } from '@design/feedback/EmptyState';
import { chartColor } from '@design/tokens';
import { t } from '@shared/i18n/t';
import { formatDate } from '@shared/utils/format/date';

import { formatKg, formatLongDate, formatShortDate } from '../../utils/progressFormat';
import { BodyMetricEditor } from '../BodyMetricEditor';

import type { BodyMetric } from '../../api/progress.api';

interface BodyWeightSectionProps {
  metrics: readonly BodyMetric[];
  start: string;
  end: string;
}

/** Body-weight trend over the range, then the log form and history. */
export const BodyWeightSection = ({ metrics, start, end }: BodyWeightSectionProps) => {
  const inRange = metrics
    .filter((metric) => metric.measured_on >= start && metric.measured_on <= end)
    .reverse();

  return (
    <div className="flex flex-col gap-4">
      {inRange.length >= 2 && (
        <ChartCard
          title={t('progress.weight.title')}
          description={t('progress.weight.description')}
          showTableLabel={t('progress.showTable')}
          showChartLabel={t('progress.showChart')}
          table={
            <ChartTable
              caption={t('progress.weight.title')}
              columns={[t('progress.col.date'), t('progress.weightKg')]}
              rows={[...inRange]
                .reverse()
                .map((metric) => [formatDate(metric.measured_on), formatKg(metric.weight_kg)])}
            />
          }
        >
          <LineChart
            label={t('progress.weight.label')}
            points={inRange.map((metric) => ({
              date: metric.measured_on,
              value: metric.weight_kg,
            }))}
            start={start}
            end={end}
            formatValue={formatKg}
            formatDate={formatLongDate}
            formatTick={formatShortDate}
            color={chartColor(1)}
            hasDots={inRange.length < 15}
          />
        </ChartCard>
      )}
      <BodyMetricEditor metrics={metrics} />
      {metrics.length === 0 && (
        <EmptyState
          illustration="progress"
          title={t('progress.empty')}
          description={t('progress.emptyHint')}
        />
      )}
    </div>
  );
};
