import { motion } from 'motion/react';

import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

import { DURATION } from '../../motion/durations';
import { EASING } from '../../motion/easings';

interface StepperProps {
  /** Total number of steps. */
  count: number;
  /** Zero-based index of the current step. */
  current: number;
  className?: string;
}

/**
 * Onboarding step indicator: one segment per step. Completed segments are full, the current one
 * fills from the left (scaleX), upcoming ones are empty.
 */
export const Stepper = ({ count, current, className }: StepperProps) => (
  <div
    role="progressbar"
    aria-valuemin={1}
    aria-valuemax={count}
    aria-valuenow={current + 1}
    aria-valuetext={t('stepper.progress', { current: current + 1, total: count })}
    className={cn('flex w-full gap-1.5', className)}
  >
    {Array.from({ length: count }, (_, index) => (
      <span key={index} className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-3">
        <motion.span
          className="block h-full origin-left rounded-full bg-accent"
          initial={false}
          animate={{ scaleX: index < current ? 1 : index === current ? 0.5 : 0 }}
          transition={{ duration: DURATION.slow, ease: EASING.emphasized }}
        />
      </span>
    ))}
  </div>
);
