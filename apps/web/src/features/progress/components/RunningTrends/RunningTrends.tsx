import { ChartCard } from '@design/charts/ChartCard';
import { ChartTable } from '@design/charts/ChartTable';
import { LineChart } from '@design/charts/LineChart';
import { chartColor } from '@design/tokens';
import { t } from '@shared/i18n/t';
import { formatDate } from '@shared/utils/format/date';

import { formatKm, formatLongDate, formatPace, formatShortDate } from '../../utils/progressFormat';

import type { RunEntry } from '../../api/progress.api';

interface RunningTrendsProps {
  runs: readonly RunEntry[];
  start: string;
  end: string;
  isRefreshing: boolean;
}

/**
 * Distance and pace as two small charts sharing the x range: two measures on different scales
 * never share one axis.
 */
export const RunningTrends = ({ runs, start, end, isRefreshing }: RunningTrendsProps) => {
  const paced = runs.filter(
    (run): run is RunEntry & { pace_seconds_per_km: number } => run.pace_seconds_per_km !== null,
  );
  const common = {
    start,
    end,
    formatDate: formatLongDate,
    formatTick: formatShortDate,
    hasDots: true,
    height: 160,
  };

  return (
    <ChartCard
      title={t('progress.running.title')}
      description={t('progress.running.description')}
      showTableLabel={t('progress.showTable')}
      showChartLabel={t('progress.showChart')}
      isRefreshing={isRefreshing}
      table={
        <ChartTable
          caption={t('progress.running.title')}
          columns={[t('progress.col.date'), t('progress.col.distance'), t('progress.col.pace')]}
          rows={[...runs]
            .reverse()
            .map((run) => [
              formatDate(run.day),
              formatKm(run.distance_km),
              run.pace_seconds_per_km === null ? '—' : formatPace(run.pace_seconds_per_km),
            ])}
        />
      }
    >
      {runs.length === 0 ? (
        <p className="text-content-secondary py-10 text-center text-sm">
          {t('progress.running.empty')}
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <h4 className="text-content-secondary mb-1 text-sm">
              {t('progress.running.distance')}
            </h4>
            <LineChart
              {...common}
              label={t('progress.running.distanceLabel')}
              points={runs.map((run) => ({ date: run.day, value: run.distance_km }))}
              formatValue={formatKm}
              color={chartColor(1)}
              isZeroBased
            />
          </div>
          {paced.length > 0 && (
            <div>
              <h4 className="text-content-secondary mb-1 text-sm">{t('progress.running.pace')}</h4>
              <LineChart
                {...common}
                label={t('progress.running.paceLabel')}
                points={paced.map((run) => ({ date: run.day, value: run.pace_seconds_per_km }))}
                formatValue={formatPace}
                color={chartColor(1)}
              />
            </div>
          )}
        </div>
      )}
    </ChartCard>
  );
};
