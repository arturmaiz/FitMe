import { AnimatePresence, m } from 'motion/react';

import { fade } from '@design/motion';
import { t, type TranslationKey } from '@shared/i18n/t';

import type { Phase } from '../../../../engine/types';

/** "Lower — inhale", synced to the timeline. Cross-fades between phases. */
export const PhaseCaption = ({ phase }: { phase: Phase | undefined }) => (
  <div className="flex h-7 items-center justify-center">
    <AnimatePresence mode="wait" initial={false}>
      {phase && (
        <m.p
          key={`${phase.action}-${phase.breath}-${phase.at}`}
          variants={fade}
          initial="initial"
          animate="enter"
          exit="exit"
          className="text-sm font-medium"
        >
          {t(`player.phase.${phase.action}` as TranslationKey)}
          <span className="text-content-muted">
            {' — '}
            {t(`player.breath.${phase.breath}` as TranslationKey)}
          </span>
        </m.p>
      )}
    </AnimatePresence>
  </div>
);
