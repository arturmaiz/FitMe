import { isMuscle, type Muscle } from '@hayde/domain';

import { ChartCard } from '@design/charts/ChartCard';
import { ChartTable } from '@design/charts/ChartTable';
import { HEAT_LEVELS, heatColor, type HeatLevel } from '@design/tokens';
import { t, tOption } from '@shared/i18n/t';

import { WEEKLY_SET_STEPS } from '../../model/progress.constants';
import { formatNumber } from '../../utils/progressFormat';
import { MuscleFigure } from './components/MuscleFigure';

import type { MuscleSets } from '../../api/progress.api';

interface MuscleMapProps {
  rows: readonly MuscleSets[];
  days: number;
  isRefreshing: boolean;
}

const levelFor = (weekly: number): HeatLevel => {
  if (weekly <= 0) return 0;
  const step = WEEKLY_SET_STEPS.findIndex((limit) => weekly < limit);
  return (step === -1 ? 5 : step + 1) as HeatLevel;
};

/** Weekly sets per muscle over the range, on a front and back figure and as a ranked list. */
export const MuscleMap = ({ rows, days, isRefreshing }: MuscleMapProps) => {
  const weeks = days / 7;
  const ranked = rows
    .filter((row): row is MuscleSets & { muscle: Muscle } => isMuscle(row.muscle))
    .map((row) => ({ muscle: row.muscle, weekly: row.sets / weeks }));
  const levels: Partial<Record<Muscle, HeatLevel>> = Object.fromEntries(
    ranked.map((row) => [row.muscle, levelFor(row.weekly)]),
  );
  const steps = ['1', ...WEEKLY_SET_STEPS.map(String)];

  return (
    <ChartCard
      title={t('progress.muscles.title')}
      description={t('progress.muscles.description')}
      showTableLabel={t('progress.showTable')}
      showChartLabel={t('progress.showChart')}
      isRefreshing={isRefreshing}
      table={
        <ChartTable
          caption={t('progress.muscles.title')}
          columns={[t('progress.col.muscle'), t('progress.col.weeklySets')]}
          rows={ranked.map((row) => [tOption('muscle', row.muscle), formatNumber(row.weekly)])}
        />
      }
    >
      {ranked.length === 0 ? (
        <p className="text-content-secondary py-10 text-center text-sm">
          {t('progress.muscles.empty')}
        </p>
      ) : (
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:justify-around">
          <div className="flex gap-2">
            <MuscleFigure view="front" caption={t('progress.muscles.front')} levels={levels} />
            <MuscleFigure view="back" caption={t('progress.muscles.back')} levels={levels} />
          </div>
          <div className="flex w-full max-w-72 flex-col gap-3">
            <ol className="flex flex-col gap-1.5 text-sm">
              {ranked.slice(0, 6).map((row) => (
                <li key={row.muscle} className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2">
                    <span
                      aria-hidden
                      className="size-2.5 rounded-sm"
                      style={{ backgroundColor: heatColor(levelFor(row.weekly)) }}
                    />
                    {tOption('muscle', row.muscle)}
                  </span>
                  <span className="text-content-secondary whitespace-nowrap tabular-nums">
                    {t('progress.muscles.perWeek', { n: formatNumber(row.weekly) })}
                  </span>
                </li>
              ))}
            </ol>
            <div className="text-content-muted flex flex-col gap-1 text-xs">
              <span>{t('progress.muscles.scale')}</span>
              <div className="flex gap-1">
                {HEAT_LEVELS.map((level, index) => (
                  <span key={level} className="flex flex-1 flex-col gap-0.5">
                    <span
                      className="h-2 rounded-sm"
                      style={{ backgroundColor: heatColor(level) }}
                    />
                    <span className="tabular-nums">
                      {index === HEAT_LEVELS.length - 1 ? `${steps[index] ?? ''}+` : steps[index]}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </ChartCard>
  );
};
