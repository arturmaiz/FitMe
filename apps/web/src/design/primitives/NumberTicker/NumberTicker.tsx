import { animate, motion, useMotionValue, useTransform } from 'motion/react';
import { useEffect, useMemo } from 'react';

import { cn } from '@shared/utils/cn';

import { DURATION } from '../../motion/durations';
import { EASING } from '../../motion/easings';
import { useReducedMotionPref } from '../../motion/useReducedMotionPref';

interface NumberTickerProps {
  value: number;
  /** Counts up from here on mount. */
  from?: number;
  decimals?: number;
  locale?: string;
  className?: string;
}

/**
 * A number that counts to its value on mount and on every change. Digits are tabular, so the width
 * stays steady. Screen readers get the final value only.
 */
export const NumberTicker = ({
  value,
  from = 0,
  decimals = 0,
  locale,
  className,
}: NumberTickerProps) => {
  const isReduced = useReducedMotionPref();
  const motionValue = useMotionValue(isReduced ? value : from);
  const formatter = useMemo(
    () =>
      new Intl.NumberFormat(locale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }),
    [locale, decimals],
  );
  const display = useTransform(motionValue, (latest) => formatter.format(latest));

  useEffect(() => {
    if (isReduced) {
      motionValue.set(value);
      return;
    }
    const controls = animate(motionValue, value, {
      duration: DURATION.hero * 1.5,
      ease: EASING.emphasized,
    });
    return () => {
      controls.stop();
    };
  }, [value, isReduced, motionValue]);

  return (
    <span className={cn('tabular-nums', className)}>
      <motion.span aria-hidden>{display}</motion.span>
      <span className="sr-only">{formatter.format(value)}</span>
    </span>
  );
};
