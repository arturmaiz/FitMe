import { AnimatePresence, m } from 'motion/react';

import type { MacroTotals, NutritionTargets } from '@hayde/domain';

import { Skeleton } from '@design/feedback/Skeleton';
import { Icon } from '@design/icons/Icon';
import { pop } from '@design/motion';
import { NumberTicker } from '@design/primitives/NumberTicker';
import { ProgressRing } from '@design/primitives/ProgressRing';
import { t } from '@shared/i18n/t';

import { formatKcal } from '../../utils/formatNutrition';
import { MacroBar } from '../MacroBar';

interface DaySummaryProps {
  eaten: MacroTotals;
  targets: NutritionTargets | null;
  /** Only habits and protein: no calorie, carb or fat numbers. */
  isNumbersHidden: boolean;
  mealsLogged: number;
  /** Training-day carbs are on and today is a training day. */
  isTrainingBoost: boolean;
}

const MACRO_COLORS = {
  protein: 'var(--color-chart-1)',
  carbs: 'var(--color-chart-2)',
  fat: 'var(--color-chart-3)',
} as const;

/**
 * The day at a glance: a calorie ring that fills as food is logged and a bar per macro. With
 * numbers hidden it shows protein and how many meals are logged instead.
 */
export const DaySummary = ({
  eaten,
  targets,
  isNumbersHidden,
  mealsLogged,
  isTrainingBoost,
}: DaySummaryProps) => {
  if (!targets) return <Skeleton className="h-40 w-full rounded-2xl" />;

  const left = targets.kcal - eaten.kcal;
  const ringValue = isNumbersHidden
    ? eaten.protein_g / targets.protein_g
    : eaten.kcal / targets.kcal;

  return (
    <section
      aria-label={t('nutrition.summary')}
      className="grid items-center gap-6 sm:grid-cols-[auto_1fr] sm:gap-10"
    >
      <div className="flex flex-col items-center gap-2">
        <ProgressRing
          value={ringValue}
          size={148}
          strokeWidth={12}
          color={isNumbersHidden ? MACRO_COLORS.protein : 'var(--color-accent)'}
          label={
            isNumbersHidden
              ? t('nutrition.proteinRing', { n: Math.round(eaten.protein_g) })
              : t('nutrition.kcalRing', {
                  eaten: formatKcal(eaten.kcal),
                  target: formatKcal(targets.kcal),
                })
          }
        >
          <div className="flex flex-col items-center">
            <NumberTicker
              value={isNumbersHidden ? eaten.protein_g : eaten.kcal}
              format={formatKcal}
              className="type-figure text-4xl leading-none"
            />
            <span className="text-content-muted mt-1 text-xs">
              {isNumbersHidden
                ? t('nutrition.proteinOf', { n: formatKcal(targets.protein_g) })
                : t('nutrition.kcalOf', { n: formatKcal(targets.kcal) })}
            </span>
          </div>
        </ProgressRing>
        {!isNumbersHidden && (
          <p className="text-content-secondary text-sm tabular" aria-live="polite">
            {left >= 0
              ? t('nutrition.kcalLeft', { n: formatKcal(left) })
              : t('nutrition.kcalOver', { n: formatKcal(-left) })}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <MacroBar
          label={t('nutrition.protein')}
          value={eaten.protein_g}
          target={targets.protein_g}
          color={MACRO_COLORS.protein}
        />
        {!isNumbersHidden && (
          <>
            <MacroBar
              label={t('nutrition.carbs')}
              value={eaten.carbs_g}
              target={targets.carbs_g}
              color={MACRO_COLORS.carbs}
            />
            <MacroBar
              label={t('nutrition.fat')}
              value={eaten.fat_g}
              target={targets.fat_g}
              color={MACRO_COLORS.fat}
            />
          </>
        )}
        {isNumbersHidden && (
          <p className="text-content-secondary text-sm">
            {t('nutrition.mealsLogged', { n: mealsLogged })}
          </p>
        )}
        <AnimatePresence initial={false}>
          {isTrainingBoost && !isNumbersHidden && (
            <m.p
              variants={pop}
              initial="initial"
              animate="enter"
              exit="exit"
              className="text-content-secondary flex items-center gap-1.5 text-xs"
            >
              <Icon name="flame" size={14} className="text-accent" />
              {t('nutrition.trainingDay')}
            </m.p>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};
