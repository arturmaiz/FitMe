import { m } from 'motion/react';

import { DURATION, EASING } from '../../motion';

interface LogoMarkProps {
  size?: number;
  /** Draws the strokes in, for the boot loader. */
  shouldDraw?: boolean;
  label?: string;
}

const STROKES = [
  // Two uprights of the "H", then a crossbar that is also a heartbeat line.
  'M14 10v28',
  'M34 10v28',
  'M8 24h8l3-6l5 12l4-9l2 3h10',
];

/** The Hayde mark. When drawing, each stroke follows the previous one (an SVG path draw). */
export const LogoMark = ({ size = 48, shouldDraw = false, label }: LogoMarkProps) => (
  <svg
    viewBox="0 0 48 48"
    width={size}
    height={size}
    fill="none"
    role={label ? 'img' : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : true}
  >
    <rect x="1" y="1" width="46" height="46" rx="14" fill="var(--color-surface-2)" />
    {STROKES.map((d, index) => (
      <m.path
        key={d}
        d={d}
        stroke={index === 2 ? 'var(--color-accent)' : 'var(--color-content-primary)'}
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={shouldDraw ? { pathLength: 0, opacity: 0 } : false}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{
          duration: DURATION.hero,
          delay: shouldDraw ? index * 0.18 : 0,
          ease: EASING.standard,
        }}
      />
    ))}
  </svg>
);
