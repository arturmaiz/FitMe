import { ACTIVITIES, pickOption } from '@hayde/domain';

import { activityColor } from '@design/tokens';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

import { WEEK, weekdayName } from '../../utils/weekday';

import type { PlanSession } from '../../model/plan.types';

interface WeekStripProps {
  sessions: readonly PlanSession[];
  today: number;
}

/** The week at a glance: seven days, each a link to its session or marked as rest. */
export const WeekStrip = ({ sessions, today }: WeekStripProps) => (
  <nav aria-label={t('plan.week')}>
    <ol className="bg-surface-1 grid grid-cols-7 gap-1 rounded-2xl p-2">
      {WEEK.map((day) => {
        const session = sessions.find((candidate) => candidate.day_of_week === day);
        const isToday = day === today;
        const content = (
          <>
            <span
              className={cn(
                'text-xs',
                isToday ? 'text-accent font-semibold' : 'text-content-muted',
              )}
            >
              {weekdayName(day, 'short')}
            </span>
            <span
              aria-hidden
              className={cn(
                'flex size-6 sm:size-8 items-center justify-center rounded-full border text-xs',
                session ? 'border-transparent' : 'border-border border-dashed',
                isToday && 'ring-accent ring-2 ring-offset-2 ring-offset-(--color-surface-1)',
              )}
              style={
                session
                  ? {
                      backgroundColor: activityColor(
                        pickOption(ACTIVITIES, session.focus) ?? 'strength',
                      ),
                    }
                  : {}
              }
            />
            <span className="text-content-secondary w-full truncate text-center text-[0.7rem]">
              {session?.title ?? t('plan.rest')}
            </span>
          </>
        );
        return (
          <li key={day} className="min-w-0">
            {session ? (
              <a
                href={`#day-${String(day)}`}
                aria-current={isToday ? 'date' : undefined}
                className="hover:bg-surface-2 flex flex-col items-center gap-2 rounded-xl py-1.5"
              >
                {content}
              </a>
            ) : (
              <div className="flex flex-col items-center gap-2 py-1.5">{content}</div>
            )}
          </li>
        );
      })}
    </ol>
  </nav>
);
