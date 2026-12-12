import { m } from 'motion/react';

import { SPRING } from '@design/motion';
import { NumberTicker } from '@design/primitives/NumberTicker';
import { t } from '@shared/i18n/t';

import { formatGrams } from '../../utils/formatNutrition';

interface MacroBarProps {
  label: string;
  value: number;
  target: number;
  /** A chart colour token, e.g. `var(--color-chart-1)`. */
  color: string;
}

const formatWhole = (value: number) => formatGrams(Math.round(value));

/**
 * One macro: the amount eaten against the target, with a bar that fills from the left as food is
 * logged. Past the target the bar simply stays full; the text says how far over, without colour
 * judgement.
 */
export const MacroBar = ({ label, value, target, color }: MacroBarProps) => {
  const ratio = target > 0 ? Math.min(value / target, 1) : 0;
  const over = value - target;

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="flex items-center gap-2 font-medium">
          <span aria-hidden className="size-2 rounded-full" style={{ background: color }} />
          {label}
        </span>
        <span className="text-content-secondary tabular">
          <NumberTicker
            value={value}
            format={formatWhole}
            className="text-content-primary font-semibold"
          />
          {' / '}
          {t('nutrition.grams', { n: formatWhole(target) })}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={Math.round(target)}
        aria-valuenow={Math.round(value)}
        aria-valuetext={t('nutrition.macroOf', {
          value: formatWhole(value),
          target: formatWhole(target),
        })}
        className="bg-surface-3 h-2 overflow-hidden rounded-full"
      >
        <m.div
          className="h-full origin-left rounded-full"
          style={{ background: color }}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: ratio }}
          transition={SPRING.gentle}
        />
      </div>
      {over > 0.5 && (
        <p className="text-content-muted text-xs">
          {t('nutrition.over', { n: formatWhole(over) })}
        </p>
      )}
    </div>
  );
};
