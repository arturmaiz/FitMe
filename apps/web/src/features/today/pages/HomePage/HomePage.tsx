import { useState } from 'react';
import { Link } from 'react-router';

import { EmptyState } from '@design/feedback/EmptyState';
import { Icon } from '@design/icons/Icon';
import { CoachMark } from '@design/primitives/CoachMark';
import { useGoals } from '@features/goals';
import { useHealthConditions } from '@features/injuries';
import { useProfile } from '@features/profile';
import { useBodyMetrics } from '@features/progress';
import { useWorkouts, WorkoutCard } from '@features/workout';
import { formatRegions } from '@shared/i18n/formatRegions';
import { t, tOption } from '@shared/i18n/t';
import { formatDate } from '@shared/utils/format/date';

import { StatCard } from '../../components/StatCard';
import { TodaySession } from '../../components/TodaySession';
import { TrainingWeek } from '../../components/TrainingWeek';

const RECENT_WORKOUTS = 3;

const formatToday = (now: number) =>
  new Intl.DateTimeFormat('en', { weekday: 'long', day: 'numeric', month: 'long' }).format(now);

/**
 * Today: the date, then today's session as the page headline (with the injuries it works
 * around), then a ruled logbook of the week's numbers and the latest workouts.
 */
export const HomePage = () => {
  const profile = useProfile();
  const goals = useGoals();
  const workouts = useWorkouts();
  const metrics = useBodyMetrics();
  const conditions = useHealthConditions();

  const activeGoal = goals.data?.find((goal) => goal.is_active);
  const latestWeight = metrics.data?.[0];
  const activeConditions = conditions.data?.filter((condition) => condition.is_active) ?? [];
  const protectedRegions = [...new Set(activeConditions.map((condition) => condition.body_region))];
  const recent = workouts.data?.slice(0, RECENT_WORKOUTS) ?? [];
  const [now] = useState(Date.now);
  const weekAgo = new Date(now);
  weekAgo.setDate(weekAgo.getDate() - 6);
  weekAgo.setHours(0, 0, 0, 0);
  const thisWeek =
    workouts.data?.filter(
      (workout) =>
        Date.parse(workout.performed_at) >= weekAgo.getTime() &&
        Date.parse(workout.performed_at) <= now,
    ).length ?? 0;

  const name = profile.data?.display_name;

  return (
    <>
      <p className="text-content-secondary mb-4 text-sm font-medium">
        {name ? t('today.dateNamed', { date: formatToday(now), name }) : formatToday(now)}
      </p>

      <section
        aria-label={t('today.session')}
        className="training-hero relative isolate mb-5 overflow-hidden rounded-3xl p-6 sm:p-9"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-1 -right-1 -z-10 opacity-85 sm:top-1/2 sm:bottom-auto sm:right-1 sm:-translate-y-1/2 sm:opacity-95"
        >
          <CoachMark size={244} />
        </div>
        <div className="sm:max-w-[65%]">
          <TodaySession protectedRegions={protectedRegions} />
        </div>
        <Link
          to="/coach"
          className="group text-accent mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-semibold"
        >
          <Icon name="coach" />
          {t('coach.ask')}
          <Icon
            name="arrowRight"
            className="transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
          />
        </Link>
      </section>

      {workouts.data && <TrainingWeek now={now} workouts={workouts.data} />}
      <section aria-labelledby="today-numbers" className="mb-8">
        <h2 id="today-numbers" className="sr-only">
          {t('today.numbers')}
        </h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            to="/workouts"
            label={t('today.thisWeek')}
            value={
              activeGoal
                ? t('today.ofTarget', { n: thisWeek, target: activeGoal.days_per_week })
                : t('today.workoutsCount', { n: thisWeek })
            }
            detail={activeGoal && t('today.workoutsUnit')}
          />
          <StatCard
            to="/goals"
            label={t('today.goal')}
            value={
              activeGoal ? tOption('primary_goal', activeGoal.primary_goal) : t('today.noGoal')
            }
            detail={
              activeGoal &&
              t('goals.schedule', {
                days: activeGoal.days_per_week,
                minutes: activeGoal.minutes_per_session,
              })
            }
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
            detail={protectedRegions.length > 0 ? formatRegions(protectedRegions) : undefined}
          />
        </div>
      </section>

      <section aria-labelledby="today-recent">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="today-recent" className="text-xl">
            {t('today.recent')}
          </h2>
          <Link
            to="/workouts/new"
            className="border-border-strong hover:bg-surface-2 inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition-colors"
          >
            <Icon name="plus" size={16} />
            {t('workout.add')}
          </Link>
        </div>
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
