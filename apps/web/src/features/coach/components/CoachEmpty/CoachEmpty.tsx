import { m } from 'motion/react';

import { LogoMark } from '@design/icons/LogoMark';
import { SPRING, staggerContainer, staggerItem } from '@design/motion';
import { t } from '@shared/i18n/t';

const SUGGESTIONS = [
  'coach.suggest.tight',
  'coach.suggest.stall',
  'coach.suggest.swap',
  'coach.suggest.week',
] as const;

interface CoachEmptyProps {
  isDisabled: boolean;
  onPick: (text: string) => void;
}

/** The first visit: who the coach is, and a few things to ask that send in one tap. */
export const CoachEmpty = ({ isDisabled, onPick }: CoachEmptyProps) => (
  <m.div
    variants={staggerContainer}
    initial="initial"
    animate="enter"
    className="flex flex-col gap-6 py-6"
  >
    <m.div variants={staggerItem}>
      <LogoMark size={44} shouldDraw />
    </m.div>
    <m.div variants={staggerItem} className="flex flex-col gap-2">
      <h2 className="type-display text-3xl">{t('coach.empty.title')}</h2>
      <p className="text-content-secondary max-w-prose">{t('coach.empty.description')}</p>
    </m.div>
    <m.ul
      variants={staggerItem}
      className="flex flex-col gap-2"
      aria-label={t('coach.suggestions')}
    >
      {SUGGESTIONS.map((key) => (
        <li key={key}>
          <m.button
            type="button"
            disabled={isDisabled}
            whileTap={{ scale: 0.98 }}
            transition={SPRING.snappy}
            onClick={() => {
              onPick(t(key));
            }}
            className="border-border hover:border-border-strong hover:bg-surface-1 flex min-h-12 w-full items-center rounded-2xl border px-4 text-left text-sm transition-colors disabled:opacity-50"
          >
            {t(key)}
          </m.button>
        </li>
      ))}
    </m.ul>
  </m.div>
);
