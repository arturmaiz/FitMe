import { m } from 'motion/react';
import { useState } from 'react';

import { DURATION, EASING, STAGGER } from '@design/motion';
import { NumberTicker } from '@design/primitives/NumberTicker';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';
import { formatDate, toIsoDate } from '@shared/utils/format/date';

interface TrainingWeekProps {
  now: number;
  workouts: readonly { performed_at: string; duration_minutes: number | null }[];
}

const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'short' });

/** Local calendar days, including DST changes. A log without a duration still counts. */
export const TrainingWeek = ({ now, workouts }: TrainingWeekProps) => {
  const [selected, setSelected] = useState<number | null>(null);
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now);
    date.setDate(date.getDate() + index - 6);
    const key = toIsoDate(date);
    const entries = workouts.filter((workout) => toIsoDate(new Date(workout.performed_at)) === key);
    return {
      key,
      date,
      sessions: entries.length,
      minutes: entries.reduce((sum, entry) => sum + (entry.duration_minutes ?? 0), 0),
    };
  });
  const peak = Math.max(1, ...days.map((day) => day.minutes));
  const current = selected === null ? undefined : days[selected];
  const total = current?.minutes ?? days.reduce((sum, day) => sum + day.minutes, 0);
  const sessions = current?.sessions ?? days.reduce((sum, day) => sum + day.sessions, 0);
  return (
    <section
      className="bg-surface-1 border-border mb-4 flex flex-wrap items-center gap-x-8 gap-y-4 rounded-3xl border p-5 sm:p-6"
      aria-label={t('today.numbers')}
    >
      <div
        className="flex w-full items-center justify-between gap-2 sm:w-44 sm:flex-col sm:items-start"
        aria-live="polite"
      >
        <div>
          <p className="text-content-secondary text-sm font-medium">
            {current ? formatDate(current.key) : t('today.thisWeek')}
          </p>
          <h2 className="type-figure text-3xl">
            <NumberTicker value={total} />{' '}
            <span className="text-content-muted text-base">{t('today.minuteUnit')}</span>
          </h2>
        </div>
        <span className="text-content-secondary text-sm">
          {t(sessions === 1 ? 'today.oneWorkout' : 'today.workoutsCount', { n: sessions })}
        </span>
      </div>
      <div className="flex min-w-0 flex-1 justify-between gap-1">
        {days.map(({ key, date, minutes, sessions: count }, index) => (
          <button
            type="button"
            key={key}
            aria-pressed={selected === index}
            aria-label={t('today.daySummary', { date: formatDate(key), sessions: count, minutes })}
            className="group flex min-w-0 flex-1 flex-col items-center gap-2 rounded-xl py-1"
            onClick={() => {
              setSelected(selected === index ? null : index);
            }}
          >
            <span className="bg-surface-2 group-hover:bg-surface-3 flex h-20 w-6 items-end overflow-hidden rounded-full transition-colors sm:w-8">
              {count > 0 && (
                <m.span
                  className={cn(
                    'w-full origin-bottom rounded-full',
                    selected === index ? 'bg-accent' : 'training-bar',
                  )}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{
                    duration: DURATION.slow,
                    delay: index * STAGGER,
                    ease: EASING.standard,
                  }}
                  style={{ height: `${String(Math.max(9, (100 * minutes) / peak))}%` }}
                />
              )}
            </span>
            <span
              className={cn(
                'text-xs',
                selected === index ? 'text-accent font-semibold' : 'text-content-muted',
              )}
            >
              {weekday.format(date)}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
};
