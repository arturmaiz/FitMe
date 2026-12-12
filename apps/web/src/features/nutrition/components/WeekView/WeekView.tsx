import { m } from 'motion/react';
import { useState } from 'react';

import { summarizeIntake, type MacroTotals } from '@hayde/domain';

import { ErrorState } from '@design/feedback/ErrorState';
import { SkeletonCardList } from '@design/feedback/SkeletonCardList';
import { Icon } from '@design/icons/Icon';
import { SPRING, STAGGER } from '@design/motion';
import { Button } from '@design/primitives/Button';
import { Tabs } from '@design/primitives/Tabs';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

import { useNutritionTrends } from '../../api/foods.queries';
import { formatKcal } from '../../utils/formatNutrition';
import { dayOfMonth, longDay, shortWeekday } from '../../utils/nutritionDates';
import { WeekSummary } from './components/WeekSummary';

interface WeekViewProps {
  targetFor: (day: string) => MacroTotals | null;
  isNumbersHidden: boolean;
}

type Range = 7 | 28;

/** The bar's full width stands for this share of the target, so "over" stays visible. */
const SCALE = 1.25;

/**
 * The last 7 or 28 days as a ruled list: each day's intake as a bar against its target (the
 * tick), protein, body weight and whether the trainee trained. Averages and adherence on top.
 */
export const WeekView = ({ targetFor, isNumbersHidden }: WeekViewProps) => {
  const [range, setRange] = useState<Range>(7);
  const trends = useNutritionTrends(range, true);

  if (trends.error) {
    return (
      <ErrorState
        title={t('common.loadFailed')}
        description={errorMessage(trends.error)}
        action={
          <Button variant="secondary" size="sm" onClick={() => void trends.refetch()}>
            {t('common.tryAgain')}
          </Button>
        }
      />
    );
  }
  if (!trends.data) return <SkeletonCardList label={t('common.loading')} count={4} />;

  const days = trends.data.map((day) => ({
    ...day,
    hasLogs: day.entries > 0,
    target: targetFor(day.day) ?? { kcal: 0, protein_g: 0, carbs_g: 0, fat_g: 0 },
  }));
  const summary = summarizeIntake(days);
  const weights = days.flatMap((day) => (day.weight_kg === null ? [] : [day.weight_kg]));

  return (
    <div
      className={cn(
        'flex flex-col gap-6 transition-opacity',
        trends.isPlaceholderData && 'opacity-60',
      )}
    >
      <Tabs
        label={t('nutrition.range')}
        items={[
          { value: '7', label: t('nutrition.range7') },
          { value: '28', label: t('nutrition.range28') },
        ]}
        value={String(range) as '7' | '28'}
        onValueChange={(value) => {
          setRange(value === '7' ? 7 : 28);
        }}
      />
      <WeekSummary
        summary={summary}
        days={days.length}
        weights={weights}
        isNumbersHidden={isNumbersHidden}
      />
      <ol aria-label={t('nutrition.daysList')} className="flex flex-col">
        {[...days].reverse().map((day, index) => {
          const ratio = day.target.kcal > 0 ? day.kcal / day.target.kcal : 0;
          const proteinRatio = day.target.protein_g > 0 ? day.protein_g / day.target.protein_g : 0;
          const shown = isNumbersHidden ? proteinRatio : ratio;
          return (
            <li
              key={day.day}
              aria-label={longDay(day.day)}
              className="border-border grid min-h-14 grid-cols-[2.75rem_1fr_6.5rem] items-center gap-3 border-b py-2"
            >
              <span className="flex flex-col leading-tight">
                <span className="text-content-muted text-xs">{shortWeekday(day.day)}</span>
                <span className="type-figure text-lg">{dayOfMonth(day.day)}</span>
              </span>
              <span className="bg-surface-2 relative h-3 overflow-hidden rounded-full">
                <m.span
                  className="absolute inset-y-0 left-0 w-full origin-left rounded-full"
                  style={{
                    background: isNumbersHidden ? 'var(--color-chart-1)' : 'var(--color-accent)',
                  }}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: Math.min(shown, SCALE) / SCALE }}
                  transition={{ ...SPRING.gentle, delay: Math.min(index, 14) * STAGGER }}
                />
                <span
                  aria-hidden
                  className="bg-content-primary absolute inset-y-0 w-0.5"
                  style={{ left: `${String(100 / SCALE)}%` }}
                />
              </span>
              <span className="flex flex-col items-end text-right text-sm leading-tight tabular">
                {!day.hasLogs ? (
                  <span className="text-content-muted">{t('nutrition.notLogged')}</span>
                ) : (
                  <>
                    <span>
                      {isNumbersHidden
                        ? t('nutrition.proteinShort', { n: Math.round(day.protein_g) })
                        : t('nutrition.kcal', { n: formatKcal(day.kcal) })}
                    </span>
                    {!isNumbersHidden && (
                      <span className="text-content-muted text-xs">
                        {t('nutrition.proteinShort', { n: Math.round(day.protein_g) })}
                      </span>
                    )}
                  </>
                )}
                {day.trained && (
                  <span className="text-accent mt-0.5 flex items-center gap-1 text-xs">
                    <Icon name="dumbbell" size={12} />
                    {t('nutrition.trained')}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
};
