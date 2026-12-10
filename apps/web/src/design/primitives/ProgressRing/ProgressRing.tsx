import { m } from 'motion/react';
import { type ReactNode } from 'react';

import { DURATION, EASING } from '../../motion';

interface ProgressRingProps {
  /** 0 to 1. Values outside are clamped. */
  value: number;
  size?: number;
  strokeWidth?: number;
  /** Any CSS colour; defaults to the accent. */
  color?: string;
  /** Accessible description, e.g. "3 of 4 workouts this week". */
  label: string;
  /** Centre content, usually a NumberTicker. */
  children?: ReactNode;
}

/**
 * Circular progress that fills on mount and animates to new values. The fill is an SVG path draw
 * (`pathLength`), one of the documented exceptions to the transform/opacity rule.
 */
export const ProgressRing = ({
  value,
  size = 96,
  strokeWidth = 8,
  color = 'var(--color-accent)',
  label,
  children,
}: ProgressRingProps) => {
  const clamped = Math.min(1, Math.max(0, value));
  const radius = (size - strokeWidth) / 2;

  return (
    <div
      role="img"
      aria-label={label}
      className="relative inline-flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-surface-3)"
          strokeWidth={strokeWidth}
        />
        <m.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: clamped, opacity: clamped === 0 ? 0 : 1 }}
          transition={{ duration: DURATION.hero, ease: EASING.standard }}
        />
      </svg>
      {children && (
        <div aria-hidden className="absolute inset-0 flex items-center justify-center">
          {children}
        </div>
      )}
    </div>
  );
};
