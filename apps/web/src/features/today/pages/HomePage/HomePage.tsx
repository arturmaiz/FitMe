import { useState } from 'react';
import { Link } from 'react-router';

import { EmptyState } from '@design/feedback/EmptyState';
import { PageHeader } from '@design/primitives/PageHeader';
import { useGoals } from '@features/goals';
import { useHealthConditions } from '@features/injuries';
import { useProfile } from '@features/profile';
import { useBodyMetrics } from '@features/progress';
import { useWorkouts, WorkoutCard } from '@features/workout';
import { t, tOption } from '@shared/i18n/t';
import { formatDate } from '@shared/utils/format/date';

import { StatCard } from '../../components/StatCard';
import { TodaySession } from '../../components/TodaySession';

const RECENT_WORKOUTS = 3;
const DAY_MS = 86_400_000;

/** Today dashboard: today's planned session first, then the week's numbers and recent workouts. */
export const HomePage = () => {
  const profile = useProfile();
  const goals = useGoals();
  const workouts = useWorkouts();
  const metrics = useBodyMetrics();
  const conditions = useHealthConditions();

  const activeGoal = goals.data?.find((goal) => goal.is_active);
  const latestWeight = metrics.data?.[0];
  const activeConditions = conditions.data?.filter((condition) => condition.is_active) ?? [];
  const recent = workouts.data?.slice(0, RECENT_WORKOUTS) ?? [];
  const [now] = useState(Date.now);
  const weekAgo = now - 7 * DAY_MS;
  const thisWeek =
    workouts.data?.filter((workout) => Date.parse(workout.performed_at) >= weekAgo).length ?? 0;

  const name = profile.data?.display_name;

  return (
    <>
      <PageHeader
        title={name ? t('today.greetingNamed', { name }) : t('today.greeting')}
        description={t('today.description')}
        action={
          <Link
            to="/workouts/new"
            className="inline-flex min-h-11 items-center rounded-xl bg-[var(--color-accent)] px-4 text-sm font-medium text-[var(--color-on-accent)]"
          >
            {t('workout.add')}
          </Link>
        }
      />

      <div className="mb-6">
        <TodaySession />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          to="/goals"
          label={t('today.goal')}
          value={activeGoal ? tOption('primary_goal', activeGoal.primary_goal) : t('today.noGoal')}
          detail={
            activeGoal &&
            t('goals.schedule', {
              days: activeGoal.days_per_week,
              minutes: activeGoal.minutes_per_session,
            })
          }
        />
        <StatCard
          to="/workouts"
          label={t('today.thisWeek')}
          value={t('today.workoutsCount', { n: thisWeek })}
          detail={activeGoal && t('today.target', { n: activeGoal.days_per_week })}
        />
        <StatCard
          to="/progress"
          label={t('today.weight')}
          value={latestWeight ? `${String(latestWeight.weight_kg)} kg` : '—'}
          detail={latestWeight && formatDate(latestWeight.measured_on)}
        />
        <StatCard
          to="/injuries"
          label={t('today.injuries')}
          value={String(activeConditions.length)}
          detail={activeConditions
            .map((condition) => tOption('body_region', condition.body_region))
            .join(', ')}
        />
      </div>

      <section className="mt-8">
        <h2 className="mb-3 text-lg font-semibold">{t('today.recent')}</h2>
        {workouts.data?.length === 0 ? (
          <EmptyState
            illustration="workouts"
            title={t('workout.empty')}
            description={t('workout.emptyHint')}
          />
        ) : (
          <ul className="flex flex-col gap-3">
            {recent.map((workout) => (
              <li key={workout.id}>
                <WorkoutCard workout={workout} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
};
