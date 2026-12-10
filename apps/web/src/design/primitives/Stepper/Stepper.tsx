import { m } from 'motion/react';

import { cn } from '@shared/utils/cn';

import { DURATION, EASING } from '../../motion';

interface StepperProps {
  /** Total number of steps. */
  count: number;
  /** Zero-based index of the current step. */
  current: number;
  /** Accessible text such as "Step 2 of 6". */
  label: string;
  className?: string;
}

/**
 * Onboarding progress: one segment per step. Finished segments are full, and the current one
 * fills from the left as the user arrives on it (a `scaleX` on the fill, so only transforms move).
 */
export const Stepper = ({ count, current, label, className }: StepperProps) => (
  <div
    role="progressbar"
    aria-label={label}
    aria-valuemin={1}
    aria-valuemax={count}
    aria-valuenow={current + 1}
    className={cn('flex w-full gap-1.5', className)}
  >
    {Array.from({ length: count }, (_, index) => (
      <span key={index} className="bg-surface-3 h-1.5 flex-1 overflow-hidden rounded-full">
        <m.span
          className="bg-accent block h-full origin-left rounded-full"
          initial={false}
          animate={{ scaleX: index <= current ? 1 : 0, opacity: index === current ? 1 : 0.85 }}
          transition={{ duration: DURATION.slow, ease: EASING.standard }}
        />
      </span>
    ))}
  </div>
);
