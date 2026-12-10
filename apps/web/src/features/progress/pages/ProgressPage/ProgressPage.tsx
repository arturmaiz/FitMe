import { useState } from 'react';

import { hasFeature } from '@hayde/domain';

import { EmptyState } from '@design/feedback/EmptyState';
import { PageHeader } from '@design/primitives/PageHeader';
import { Tabs } from '@design/primitives/Tabs';
import { useTier } from '@features/billing';
import { t } from '@shared/i18n/t';
import { todayIsoDate } from '@shared/utils/format/date';

import {
  useBodyMetrics,
  useDailyTotals,
  useMilestones,
  useMuscles,
  usePersonalRecords,
  useProgressSummary,
  useRuns,
  useStrength,
} from '../../api/progress.queries';
import { BodyWeightSection } from '../../components/BodyWeightSection';
import { ConsistencyCalendar } from '../../components/ConsistencyCalendar';
import { HeroStats } from '../../components/HeroStats';
import { MilestoneBadges } from '../../components/MilestoneBadges';
import { MuscleMap } from '../../components/MuscleMap';
import { PremiumTeaser } from '../../components/PremiumTeaser';
import { PrTimeline } from '../../components/PrTimeline';
import { QueryView } from '../../components/QueryView';
import { RunningTrends } from '../../components/RunningTrends';
import { StrengthTrend } from '../../components/StrengthTrend';
import { WeeklyMinutesChart } from '../../components/WeeklyMinutesChart';
import {
  DEFAULT_RANGE,
  PROGRESS_RANGES,
  type ProgressRange,
  rangeDays,
} from '../../model/progress.constants';
import { rangeBounds } from '../../utils/progressDates';

/**
 * Progress: headline numbers and badges first, then one range filter that scopes every chart
 * below it. Advanced analytics are Premium; the server enforces that, the page only mirrors it.
 */
export const ProgressPage = () => {
  const [range, setRange] = useState<ProgressRange>(DEFAULT_RANGE);
  const [today] = useState(todayIsoDate);
  const days = rangeDays(range);
  const { start, end } = rangeBounds(days, today);
  const tier = useTier();
  const isPremium = tier.data !== undefined && hasFeature(tier.data, 'advanced_analytics');

  const summary = useProgressSummary();
  const milestones = useMilestones();
  const daily = useDailyTotals(days);
  const strength = useStrength(days, isPremium);
  const runs = useRuns(days, isPremium);
  const muscles = useMuscles(days, isPremium);
  const prs = usePersonalRecords(isPremium);
  const metrics = useBodyMetrics();
  const hasTrained = summary.data !== undefined && summary.data.total_sessions > 0;

  return (
    <>
      <PageHeader title={t('progress.title')} description={t('progress.description')} />
      <div className="flex flex-col gap-6">
        <QueryView query={summary}>
          {(data) =>
            data.total_sessions === 0 ? (
              <EmptyState
                illustration="progress"
                title={t('progress.noWorkouts')}
                description={t('progress.noWorkoutsHint')}
              />
            ) : (
              <>
                <HeroStats summary={data} />
                {milestones.data && <MilestoneBadges milestones={milestones.data} summary={data} />}
              </>
            )
          }
        </QueryView>

        <Tabs
          label={t('progress.range.label')}
          items={PROGRESS_RANGES.map((item) => ({
            value: item.value,
            label: t(`progress.range.${item.value}`),
          }))}
          value={range}
          onValueChange={setRange}
          className="sm:max-w-md"
        />

        {hasTrained && (
          <section
            aria-label={t('progress.section.activity')}
            className="grid gap-4 xl:grid-cols-2"
          >
            <QueryView query={daily}>
              {(rows, isRefreshing) => (
                <ConsistencyCalendar
                  rows={rows}
                  start={start}
                  end={end}
                  isRefreshing={isRefreshing}
                />
              )}
            </QueryView>
            <QueryView query={daily}>
              {(rows, isRefreshing) => (
                <WeeklyMinutesChart
                  rows={rows}
                  start={start}
                  end={end}
                  isRefreshing={isRefreshing}
                />
              )}
            </QueryView>
          </section>
        )}

        {hasTrained && isPremium && (
          <section
            aria-label={t('progress.section.advanced')}
            className="grid gap-4 xl:grid-cols-2"
          >
            <QueryView query={strength}>
              {(rows, isRefreshing) => (
                <StrengthTrend rows={rows} start={start} end={end} isRefreshing={isRefreshing} />
              )}
            </QueryView>
            <QueryView query={prs}>{(records) => <PrTimeline records={records} />}</QueryView>
            <QueryView query={runs}>
              {(rows, isRefreshing) => (
                <RunningTrends runs={rows} start={start} end={end} isRefreshing={isRefreshing} />
              )}
            </QueryView>
            <QueryView query={muscles}>
              {(rows, isRefreshing) => (
                <MuscleMap rows={rows} days={days} isRefreshing={isRefreshing} />
              )}
            </QueryView>
          </section>
        )}
        {hasTrained && tier.data !== undefined && !isPremium && <PremiumTeaser />}

        <section aria-labelledby="body-weight-heading" className="flex flex-col gap-3">
          <h2 id="body-weight-heading" className="text-lg font-semibold">
            {t('progress.weight.section')}
          </h2>
          <QueryView query={metrics}>
            {(data) => <BodyWeightSection metrics={data} start={start} end={end} />}
          </QueryView>
        </section>
      </div>
    </>
  );
};
