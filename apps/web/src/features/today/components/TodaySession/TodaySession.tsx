import { useState } from 'react';
import { Link } from 'react-router';

import { Skeleton } from '@design/feedback/Skeleton';
import { Icon } from '@design/icons/Icon';
import { Card } from '@design/primitives/Card';
import { CareTape } from '@design/primitives/CareTape';
import { todayWeekday, useActivePlan, weekdayName } from '@features/plan';
import { useActiveWorkout, useWorkouts } from '@features/workout';
import { formatRegions } from '@shared/i18n/formatRegions';
import { t, tOption } from '@shared/i18n/t';

const linkClass =
  'text-accent inline-flex min-h-11 items-center font-semibold underline-offset-4 hover:underline';
const buttonClass =
  'bg-accent text-on-accent hover:bg-accent-strong inline-flex min-h-13 items-center justify-center gap-2 rounded-full px-6 font-semibold transition-colors';

const isSameDay = (iso: string, day: Date) => new Date(iso).toDateString() === day.toDateString();

interface TodaySessionProps {
  /** Regions of the user's active injuries; the plan was built around them. */
  protectedRegions: readonly string[];
}

/**
 * The Today hero: today's session set as the page headline, the injuries it works around on a
 * strip of care tape, and one primary action. On a rest day it points at the next session; with
 * no plan it offers to build one.
 */
export const TodaySession = ({ protectedRegions }: TodaySessionProps) => {
  const plan = useActivePlan();
  const workouts = useWorkouts();
  const { workout: active } = useActiveWorkout();
  const [today] = useState(todayWeekday);
  const [now] = useState(() => new Date());

  if (plan.isPending) {
    return (
      <div className="flex flex-col gap-4" aria-hidden>
        <Skeleton className="h-16 w-3/4 rounded-lg" />
        <Skeleton className="h-8 w-1/2 rounded-lg" />
        <Skeleton className="h-13 w-44 rounded-xl" />
      </div>
    );
  }
  if (plan.error) return null;

  const tape = protectedRegions.length > 0 && (
    <CareTape
      shouldApply
      label={t('today.workingAround', { regions: formatRegions(protectedRegions) })}
    />
  );

  if (!plan.data) {
    return (
      <div className="flex flex-col items-start gap-5">
        <h1 className="type-display text-display max-w-[22ch]">{t('today.noPlan')}</h1>
        <p className="text-content-secondary max-w-prose text-lg">{t('today.noPlanHint')}</p>
        <Link to="/plan" className={buttonClass}>
          {t('plan.build')}
        </Link>
      </div>
    );
  }

  const sessions = plan.data.sessions;
  const session = sessions.find((candidate) => candidate.day_of_week === today);

  // A workout left unfinished on another day: offer to resume it first.
  const resumeCard = active && active.planSessionId !== session?.id && (
    <Card className="flex flex-wrap items-center justify-between gap-3 self-stretch">
      <p className="font-medium">{t('guided.otherInProgress', { title: active.title })}</p>
      <Link to={`/train/${active.planSessionId}`} className={linkClass}>
        {t('guided.resume')}
      </Link>
    </Card>
  );

  if (!session) {
    const next =
      sessions.find((candidate) => candidate.day_of_week > today) ?? sessions[0] ?? undefined;
    return (
      <div className="flex flex-col items-start gap-5">
        {resumeCard}
        <h1 className="type-display text-display">{t('today.restDay')}</h1>
        <p className="text-content-secondary max-w-prose text-lg">{t('today.restHint')}</p>
        {next && (
          <Link to={`/plan#day-${String(next.day_of_week)}`} className={linkClass}>
            {t('today.next', { day: weekdayName(next.day_of_week), title: next.title })}
          </Link>
        )}
      </div>
    );
  }

  const isDoneToday = workouts.data?.some(
    (log) => log.plan_session_id === session.id && isSameDay(log.performed_at, now),
  );
  const isActive = active?.planSessionId === session.id;
  const mainCount = session.items.filter((item) => item.section === 'main').length;

  return (
    <div className="flex flex-col items-start gap-5">
      {resumeCard}
      <h1 className="type-display text-display max-w-[24ch]">{session.title}</h1>
      {tape && <div className="-mt-1 mb-1">{tape}</div>}
      <dl className="text-content-secondary flex flex-wrap gap-x-5 gap-y-1 font-medium tabular-nums">
        <div>
          <dt className="sr-only">{t('today.activity')}</dt>
          <dd>{tOption('activity', session.focus)}</dd>
        </div>
        <div>
          <dt className="sr-only">{t('today.length')}</dt>
          <dd>{t('plan.minutes', { n: session.estimated_minutes })}</dd>
        </div>
        <div>
          <dt className="sr-only">{t('today.exercises')}</dt>
          <dd>{mainCount === 1 ? t('plan.exercise') : t('plan.exercises', { n: mainCount })}</dd>
        </div>
      </dl>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link to={`/train/${session.id}`} className={buttonClass}>
          <Icon name="play" size={18} />
          {t(isActive ? 'guided.resume' : isDoneToday ? 'guided.again' : 'guided.start')}
        </Link>
        <Link to={`/plan#day-${String(session.day_of_week)}`} className={linkClass}>
          {t('today.seeExercises')}
        </Link>
        {isDoneToday && !isActive && (
          <p className="text-success flex items-center gap-1.5 font-medium">
            <Icon name="check" size={18} />
            {t('guided.doneToday')}
          </p>
        )}
      </div>
    </div>
  );
};
