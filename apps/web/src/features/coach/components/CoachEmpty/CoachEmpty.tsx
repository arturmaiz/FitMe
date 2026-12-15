import { m } from 'motion/react';

import { Icon } from '@design/icons/Icon';
import { SPRING, staggerContainer, staggerItem } from '@design/motion';
import { CoachMark } from '@design/primitives/CoachMark';
import { t } from '@shared/i18n/t';

import { SUGGESTIONS } from '../../model/suggestions';

interface CoachEmptyProps {
  isDisabled: boolean;
  onPick: (text: string) => void;
}

export const CoachEmpty = ({ isDisabled, onPick }: CoachEmptyProps) => (
  <div className="mx-auto flex max-w-xl flex-col items-center gap-7 py-6">
    <div className="coach-aura">
      <CoachMark size={108} />
    </div>
    <h2 className="type-display text-center text-3xl">{t('coach.empty.title')}</h2>
    <m.ul
      variants={staggerContainer}
      initial="initial"
      animate="enter"
      className="grid w-full gap-2.5 sm:grid-cols-2"
      aria-label={t('coach.suggestions')}
    >
      {SUGGESTIONS.map(({ key, icon }) => (
        <m.li key={key} variants={staggerItem}>
          <m.button
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.97 }}
            transition={SPRING.snappy}
            type="button"
            disabled={isDisabled}
            onClick={() => {
              onPick(t(key));
            }}
            className="border-border bg-surface-1 hover:border-accent/50 shadow-1 flex h-full min-h-13 w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left text-sm leading-relaxed transition-colors disabled:opacity-50 sm:flex-col sm:items-start sm:py-4"
          >
            <span className="prompt-icon grid size-9 shrink-0 place-items-center rounded-xl">
              <Icon name={icon} size={19} />
            </span>
            {t(key)}
          </m.button>
        </m.li>
      ))}
    </m.ul>
  </div>
);
