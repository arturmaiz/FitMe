import { m } from 'motion/react';

import { cn } from '@shared/utils/cn';
import { type PasswordScore } from '@shared/utils/passwordStrength';

import { SPRING } from '../../motion';

interface PasswordStrengthMeterProps {
  score: PasswordScore;
  /** One label per score, 0 (empty) to 4 (strong). */
  labels: readonly [string, string, string, string, string];
}

const TONES = ['bg-surface-3', 'bg-danger', 'bg-warning', 'bg-success', 'bg-success'] as const;

/** Four bars that fill as the password gets stronger, with a live text label. */
export const PasswordStrengthMeter = ({ score, labels }: PasswordStrengthMeterProps) => (
  <div className="flex items-center gap-3">
    <div aria-hidden className="flex flex-1 gap-1">
      {[1, 2, 3, 4].map((bar) => (
        <span key={bar} className="bg-surface-3 h-1 flex-1 overflow-hidden rounded-full">
          <m.span
            className={cn('block h-full origin-left rounded-full', TONES[score])}
            initial={false}
            animate={{ scaleX: bar <= score ? 1 : 0 }}
            transition={SPRING.snappy}
          />
        </span>
      ))}
    </div>
    <p aria-live="polite" className="text-content-secondary min-w-16 text-right text-xs">
      {labels[score]}
    </p>
  </div>
);
