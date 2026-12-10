import { motion } from 'motion/react';

import { DURATION } from '../../motion/durations';
import { EASING } from '../../motion/easings';

interface LogoMarkProps {
  size?: number;
  /** Draws the mark in (app boot). Otherwise it renders static. */
  isAnimated?: boolean;
  className?: string;
}

/** The Hayde mark: an "H" whose crossbar rises like a progress line, inside a rounded square. */
export const LogoMark = ({ size = 32, isAnimated = false, className }: LogoMarkProps) => {
  const draw = (delay: number) =>
    isAnimated
      ? {
          initial: { pathLength: 0, opacity: 0 },
          animate: { pathLength: 1, opacity: 1 },
          transition: { duration: DURATION.hero, ease: EASING.emphasized, delay },
        }
      : {};

  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className={className} aria-hidden>
      <motion.rect
        x="3"
        y="3"
        width="42"
        height="42"
        rx="13"
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="3"
        {...draw(0)}
      />
      <motion.path
        d="M16 14v20M32 14v20"
        fill="none"
        stroke="var(--color-content-primary)"
        strokeWidth="4"
        strokeLinecap="round"
        {...draw(0.2)}
      />
      <motion.path
        d="M16 27l6-4 4 3 6-5"
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...draw(0.45)}
      />
    </svg>
  );
};
