import { useState } from 'react';
import { Link } from 'react-router';

import { Skeleton } from '@design/feedback/Skeleton';
import { Card } from '@design/primitives/Card';
import { SessionCard, todayWeekday, useActivePlan, weekdayName } from '@features/plan';
import { t } from '@shared/i18n/t';

const linkClass = 'text-accent text-sm font-medium underline-offset-2 hover:underline';

/** Today's planned session, or a rest-day card pointing at the next one, or a nudge to build a plan. */
export const TodaySession = () => {
  const plan = useActivePlan();
  const [today] = useState(todayWeekday);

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
  if (session) {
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
        <SessionCard session={session} isToday />
      </section>
    );
  }

  const next =
    sessions.find((candidate) => candidate.day_of_week > today) ?? sessions[0] ?? undefined;
  return (
    <Card className="flex flex-col gap-1">
      <h2 className="text-lg font-semibold">{t('today.restDay')}</h2>
      <p className="text-content-secondary text-sm">{t('today.restHint')}</p>
      {next && (
        <Link to={`/plan#day-${String(next.day_of_week)}`} className={`${linkClass} mt-1`}>
          {t('today.next', { day: weekdayName(next.day_of_week), title: next.title })}
        </Link>
      )}
    </Card>
  );
};
