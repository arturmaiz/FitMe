import { useState } from 'react';
import { Link } from 'react-router';

import { Skeleton } from '@design/feedback/Skeleton';
import { Icon } from '@design/icons/Icon';
import { Card } from '@design/primitives/Card';
import { SessionCard, todayWeekday, useActivePlan, weekdayName } from '@features/plan';
import { useActiveWorkout, useWorkouts } from '@features/workout';
import { t } from '@shared/i18n/t';

const linkClass = 'text-accent text-sm font-medium underline-offset-2 hover:underline';
const buttonClass =
  'bg-accent text-on-accent inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-medium';

const isSameDay = (iso: string, day: Date) => new Date(iso).toDateString() === day.toDateString();

/** Today's planned session, or a rest-day card pointing at the next one, or a nudge to build a plan. */
export const TodaySession = () => {
  const plan = useActivePlan();
  const workouts = useWorkouts();
  const { workout: active } = useActiveWorkout();
  const [today] = useState(todayWeekday);
  const [now] = useState(() => new Date());

  if (plan.isPending) return <Skeleton className="h-32 w-full rounded-2xl" />;
  if (plan.error) return null;

  if (!plan.data) {
    return (
      <Card className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-medium">{t('today.noPlan')}</p>
        <Link to="/plan" className={linkClass}>
          {t('plan.build')}
        </Link>
      </Card>
    );
  }

  const sessions = plan.data.sessions;
  const session = sessions.find((candidate) => candidate.day_of_week === today);

  // A workout left unfinished on another day: offer to resume it first.
  const resumeCard = active && active.planSessionId !== session?.id && (
    <Card className="mb-3 flex flex-wrap items-center justify-between gap-3">
      <p className="font-medium">{t('guided.otherInProgress', { title: active.title })}</p>
      <Link to={`/train/${active.planSessionId}`} className={buttonClass}>
        {t('guided.resume')}
      </Link>
    </Card>
  );

  if (session) {
    const isDoneToday = workouts.data?.some(
      (log) => log.plan_session_id === session.id && isSameDay(log.performed_at, now),
    );
    const isActive = active?.planSessionId === session.id;
    return (
      <section aria-labelledby="today-session" className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h2 id="today-session" className="text-lg font-semibold">
            {t('today.session')}
          </h2>
          <Link to="/plan" className={linkClass}>
            {t('today.viewPlan')}
          </Link>
        </div>
        {resumeCard}
        <SessionCard session={session} isToday />
        <div className="flex flex-wrap items-center gap-3">
          {isDoneToday && !isActive && (
            <p className="text-success flex items-center gap-1.5 text-sm font-medium">
              <Icon name="check" size={16} />
              {t('guided.doneToday')}
            </p>
          )}
          <Link to={`/train/${session.id}`} className={buttonClass}>
            <Icon name="play" size={16} />
            {t(isActive ? 'guided.resume' : isDoneToday ? 'guided.again' : 'guided.start')}
          </Link>
        </div>
      </section>
    );
  }

  const next =
    sessions.find((candidate) => candidate.day_of_week > today) ?? sessions[0] ?? undefined;
  return (
    <>
      {resumeCard}
      <Card className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">{t('today.restDay')}</h2>
        <p className="text-content-secondary text-sm">{t('today.restHint')}</p>
        {next && (
          <Link to={`/plan#day-${String(next.day_of_week)}`} className={`${linkClass} mt-1`}>
            {t('today.next', { day: weekdayName(next.day_of_week), title: next.title })}
          </Link>
        )}
      </Card>
    </>
  );
};
