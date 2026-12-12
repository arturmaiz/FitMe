import { m } from 'motion/react';

import { WATER_STEP_ML } from '@hayde/domain';

import { Icon } from '@design/icons/Icon';
import { SPRING } from '@design/motion';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';
import { haptic } from '@shared/utils/haptics';

interface WaterCounterProps {
  ml: number;
  goalMl: number;
  onChange: (ml: number) => void;
}

const MAX_GLASSES = 12;
const FORMAT = new Intl.NumberFormat('en');

/**
 * A quick-tap water counter: one glass per 250 ml of the goal. Each tap fills the next glass
 * from the bottom; reaching the goal gets a success buzz.
 */
export const WaterCounter = ({ ml, goalMl, onChange }: WaterCounterProps) => {
  const glasses = Math.min(Math.ceil(goalMl / WATER_STEP_ML), MAX_GLASSES);
  const filled = Math.floor(ml / WATER_STEP_ML);

  const change = (delta: number) => {
    const next = Math.min(Math.max(ml + delta, 0), 10_000);
    if (next === ml) return;
    haptic(delta > 0 && ml < goalMl && next >= goalMl ? 'success' : 'tap');
    onChange(next);
  };

  return (
    <section
      aria-labelledby="water-title"
      className="border-border flex flex-wrap items-center justify-between gap-4 border-y py-4"
    >
      <div className="flex min-w-0 flex-col gap-2">
        <h2 id="water-title" className="flex items-center gap-2 text-base">
          <Icon name="droplet" size={18} className="text-accent" />
          {t('nutrition.water')}
        </h2>
        <div aria-hidden className="flex flex-wrap gap-1.5">
          {Array.from({ length: glasses }, (_, index) => (
            <span
              key={index}
              className="border-border-strong relative h-6 w-4 overflow-hidden rounded-b-md rounded-t-sm border"
            >
              <m.span
                className="bg-accent absolute inset-0 origin-bottom"
                initial={false}
                animate={{ scaleY: index < filled ? 1 : 0 }}
                transition={{ ...SPRING.bouncy, delay: index < filled ? 0 : 0.02 }}
              />
            </span>
          ))}
        </div>
        <p className="text-content-secondary text-sm tabular" aria-live="polite">
          {t('nutrition.waterOf', { ml: FORMAT.format(ml), goal: FORMAT.format(goalMl) })}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <m.button
          type="button"
          whileTap={{ scale: 0.9 }}
          transition={SPRING.snappy}
          disabled={ml === 0}
          onClick={() => {
            change(-WATER_STEP_ML);
          }}
          aria-label={t('nutrition.waterRemove')}
          className="border-border-strong hover:bg-surface-2 flex size-11 items-center justify-center rounded-xl border transition-colors disabled:opacity-40"
        >
          <Icon name="minus" />
        </m.button>
        <m.button
          type="button"
          whileTap={{ scale: 0.9 }}
          transition={SPRING.snappy}
          onClick={() => {
            change(WATER_STEP_ML);
          }}
          className={cn(
            'bg-surface-2 hover:bg-surface-3 flex min-h-11 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold transition-colors',
          )}
        >
          <Icon name="plus" size={18} />
          {t('nutrition.waterAdd', { ml: WATER_STEP_ML })}
        </m.button>
      </div>
    </section>
  );
};
