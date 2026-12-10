import { animate, useInView, useReducedMotion } from 'motion/react';
import { useEffect, useRef } from 'react';

import { cn } from '@shared/utils/cn';

import { DURATION, EASING } from '../../motion';

interface NumberTickerProps {
  value: number;
  /** Formats the in-between values too, e.g. `(n) => n.toFixed(1)`. Defaults to a rounded integer. */
  format?: (value: number) => string;
  className?: string;
}

const defaultFormat = (value: number) => Math.round(value).toLocaleString();

/**
 * A number that counts up when it scrolls into view and tweens to each new value. It writes text
 * directly (no re-render per frame) and uses tabular numerals so the width doesn't jitter. The
 * final value is in the DOM from the first render for screen readers and no-JS snapshots.
 */
export const NumberTicker = ({ value, format = defaultFormat, className }: NumberTickerProps) => {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true });
  const shouldReduceMotion = useReducedMotion();
  const fromRef = useRef(0);

  useEffect(() => {
    const element = ref.current;
    if (!element || !isInView) return;
    if (shouldReduceMotion) {
      element.textContent = format(value);
      fromRef.current = value;
      return;
    }
    const controls = animate(fromRef.current, value, {
      duration: DURATION.hero * 1.5,
      ease: EASING.standard,
      onUpdate: (latest) => {
        element.textContent = format(latest);
      },
    });
    fromRef.current = value;
    return () => {
      controls.stop();
    };
  }, [value, format, isInView, shouldReduceMotion]);

  return (
    <span ref={ref} className={cn('tabular', className)}>
      {format(value)}
    </span>
  );
};
