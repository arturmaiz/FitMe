import { m } from 'motion/react';

import { modalRise } from '@design/motion';
import { Button } from '@design/primitives/Button';
import { ProgressRing } from '@design/primitives/ProgressRing';
import { t } from '@shared/i18n/t';
import { haptic } from '@shared/utils/haptics';

import { formatClock } from '../../../../utils/formatTarget';
import { useCountdown } from './useCountdown';

const EXTEND_SECONDS = 30;

interface RestTimerProps {
  endsAt: number;
  seconds: number;
  nextLabel: string;
  onExtend: (seconds: number) => void;
  onDone: () => void;
}

/** The rest between sets: a draining ring, +30 s and skip. Buzzes and closes itself at zero. */
export const RestTimer = ({ endsAt, seconds, nextLabel, onExtend, onDone }: RestTimerProps) => {
  const left = useCountdown(endsAt, () => {
    haptic('success');
    onDone();
  });
  const clock = formatClock(left);

  return (
    <m.section
      aria-labelledby="rest-title"
      variants={modalRise}
      initial="initial"
      animate="enter"
      exit="exit"
      className="glass border-border fixed inset-x-0 bottom-0 z-(--z-sticky) border-t px-4 pt-4 pb-[calc(env(safe-area-inset-bottom)+5.5rem)] md:bottom-4 md:left-auto md:right-4 md:w-80 md:rounded-2xl md:border md:pb-4"
    >
      <div className="flex items-center gap-4">
        <ProgressRing
          value={seconds > 0 ? left / seconds : 0}
          size={88}
          label={t('guided.restLeft', { time: clock })}
        >
          <span role="timer" aria-live="off" className="text-xl font-semibold tabular-nums">
            {clock}
          </span>
        </ProgressRing>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <h2 id="rest-title" className="font-semibold">
            {t('guided.rest')}
          </h2>
          <p className="text-content-secondary truncate text-sm">{nextLabel}</p>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                onExtend(EXTEND_SECONDS);
              }}
            >
              {t('guided.addRest', { n: EXTEND_SECONDS })}
            </Button>
            <Button size="sm" onClick={onDone}>
              {t('guided.skipRest')}
            </Button>
          </div>
        </div>
      </div>
    </m.section>
  );
};
