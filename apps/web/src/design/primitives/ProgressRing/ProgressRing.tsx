import { motion } from 'motion/react';

import { cn } from '@shared/utils/cn';

import { DURATION } from '../../motion/durations';
import { EASING } from '../../motion/easings';
import { cssVar, type ColorToken } from '../../tokens/colors';

import type { ReactNode } from 'react';

interface ProgressRingProps {
  /** 0–1; values outside are clamped. */
  value: number;
  /** Accessible name, e.g. "Weekly goal". */
  label: string;
  size?: number;
  strokeWidth?: number;
  color?: ColorToken;
  /** Centered content, usually a NumberTicker. */
  children?: ReactNode;
  className?: string;
}

/** Circular progress that fills on mount and animates to every new value. */
export const ProgressRing = ({
  value,
  label,
  size = 120,
  strokeWidth = 10,
  color = 'accent',
  children,
  className,
}: ProgressRingProps) => {
  const clamped = Math.min(1, Math.max(0, value));
  const radius = (size - strokeWidth) / 2;

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped * 100)}
      className={cn('relative inline-grid place-items-center', className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={cssVar('surface-3')}
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={cssVar(color)}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: clamped }}
          transition={{ duration: DURATION.hero, ease: EASING.emphasized }}
        />
      </svg>
      {children !== undefined && (
        <div className="absolute inset-0 grid place-items-center">{children}</div>
      )}
    </div>
  );
};
