import { m } from 'motion/react';

import { toast } from '@design/feedback/Toast';
import { Icon } from '@design/icons/Icon';
import { fadeUp, staggerContainer, staggerItem } from '@design/motion';
import { Button } from '@design/primitives/Button';
import { ProgressRing } from '@design/primitives/ProgressRing';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';
import { haptic } from '@shared/utils/haptics';

import { useSaveNutritionSettings } from '../../api/nutrition.queries';
import { NutritionDisclaimer } from '../NutritionDisclaimer';

const PREVIEW_BARS = [
  { token: '--color-chart-1', fill: 0.7 },
  { token: '--color-chart-2', fill: 0.45 },
  { token: '--color-chart-3', fill: 0.55 },
] as const;

const POINTS = [
  'nutrition.intro.grams',
  'nutrition.intro.targets',
  'nutrition.intro.hide',
] as const;

/**
 * Nutrition is off until the trainee asks for it, so nobody sees calorie numbers by accident.
 * This page says what turning it on does, with a small preview of the day view.
 */
export const NutritionIntro = () => {
  const save = useSaveNutritionSettings();

  return (
    <m.div
      variants={staggerContainer}
      initial="initial"
      animate="enter"
      className="flex max-w-xl flex-col gap-8"
    >
      <m.div variants={fadeUp} className="flex items-center gap-6">
        <ProgressRing value={0.62} size={112} strokeWidth={10} label={t('nutrition.intro.preview')}>
          <Icon name="bowl" size={34} className="text-accent" />
        </ProgressRing>
        <div className="flex flex-1 flex-col gap-2" aria-hidden>
          {PREVIEW_BARS.map(({ token, fill }, index) => (
            <span key={token} className="bg-surface-3 h-2 overflow-hidden rounded-full">
              <m.span
                className="block h-full origin-left rounded-full"
                style={{ background: `var(${token})` }}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: fill }}
                transition={{ duration: 0.9, delay: 0.3 + index * 0.08, ease: [0.2, 0, 0, 1] }}
              />
            </span>
          ))}
        </div>
      </m.div>

      <m.div variants={staggerItem} className="flex flex-col gap-3">
        <h1 className="type-display text-4xl">{t('nutrition.intro.title')}</h1>
        <p className="text-content-secondary">{t('nutrition.intro.description')}</p>
      </m.div>

      <m.ul variants={staggerItem} className="flex flex-col">
        {POINTS.map((key) => (
          <li key={key} className="border-border flex gap-3 border-t py-3 text-sm">
            <Icon name="check" size={18} className="text-accent mt-0.5" />
            {t(key)}
          </li>
        ))}
      </m.ul>

      <m.div variants={staggerItem} className="flex flex-col gap-4">
        <Button
          size="lg"
          isMagnetic
          isLoading={save.isPending}
          className="self-start"
          onClick={() => {
            save.mutate(
              { is_enabled: true },
              {
                onSuccess: () => {
                  haptic('success');
                },
                onError: (error) => {
                  toast.error(errorMessage(error));
                },
              },
            );
          }}
        >
          {t('nutrition.turnOn')}
        </Button>
        <NutritionDisclaimer />
      </m.div>
    </m.div>
  );
};
