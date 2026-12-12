import { m } from 'motion/react';

import { Icon } from '@design/icons/Icon';
import { SPRING } from '@design/motion';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';
import { haptic } from '@shared/utils/haptics';

import { addDays, dayOfMonth, longDay, shortWeekday, weekStart } from '../../utils/nutritionDates';

interface DayStripProps {
  day: string;
  today: string;
  onChange: (day: string) => void;
}

/**
 * The week holding the selected day, Monday first. The selection pill slides between days;
 * the arrows step a week at a time. Days after today can't be picked.
 */
export const DayStrip = ({ day, today, onChange }: DayStripProps) => {
  const monday = weekStart(day);
  const days = Array.from({ length: 7 }, (_, index) => addDays(monday, index));
  const nextWeek = addDays(monday, 7);
  const canGoForward = nextWeek <= today;

  const go = (next: string) => {
    haptic('tap');
    onChange(next > today ? today : next);
  };

  return (
    <nav aria-label={t('nutrition.days')} className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => {
          go(addDays(day, -7));
        }}
        aria-label={t('nutrition.previousWeek')}
        className="text-content-secondary hover:bg-surface-2 flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors"
      >
        <Icon name="chevronLeft" />
      </button>
      <ol className="grid flex-1 grid-cols-7 gap-0.5">
        {days.map((date) => {
          const isSelected = date === day;
          const isFuture = date > today;
          return (
            <li key={date}>
              <button
                type="button"
                disabled={isFuture}
                aria-current={isSelected ? 'date' : undefined}
                aria-label={longDay(date)}
                onClick={() => {
                  go(date);
                }}
                className={cn(
                  'relative flex min-h-14 w-full flex-col items-center justify-center rounded-xl text-xs transition-colors disabled:opacity-35',
                  isSelected
                    ? 'text-on-accent'
                    : 'text-content-secondary hover:text-content-primary',
                )}
              >
                {isSelected && (
                  <m.span
                    layoutId="nutrition-day-pill"
                    transition={SPRING.snappy}
                    className="bg-accent absolute inset-0 rounded-xl"
                  />
                )}
                <span className="relative">{shortWeekday(date)}</span>
                <span className="type-figure relative text-lg leading-tight">
                  {dayOfMonth(date)}
                </span>
                {date === today && !isSelected && (
                  <span aria-hidden className="bg-accent absolute bottom-1.5 size-1 rounded-full" />
                )}
              </button>
            </li>
          );
        })}
      </ol>
      <button
        type="button"
        disabled={!canGoForward}
        onClick={() => {
          go(addDays(day, 7));
        }}
        aria-label={t('nutrition.nextWeek')}
        className="text-content-secondary hover:bg-surface-2 flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors disabled:opacity-30"
      >
        <Icon name="chevronRight" />
      </button>
    </nav>
  );
};
