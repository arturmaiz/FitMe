import { motion } from 'motion/react';

import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

import { STAGGER } from '../../motion/durations';
import { SPRING } from '../../motion/springs';

/** Primitive parts of the figure, with the direction each one flies in from. */
const PARTS = [
  { kind: 'circle', cx: 50, cy: 16, r: 9, from: { x: 0, y: -30 } },
  { kind: 'line', d: 'M50 28v34', from: { x: 0, y: -20 } },
  { kind: 'line', d: 'M50 34L32 52', from: { x: -30, y: -10 } },
  { kind: 'line', d: 'M50 34L68 52', from: { x: 30, y: -10 } },
  { kind: 'line', d: 'M50 62L38 92', from: { x: -24, y: 30 } },
  { kind: 'line', d: 'M50 62L62 92', from: { x: 24, y: 30 } },
] as const;

interface MannequinLoaderProps {
  size?: number;
  className?: string;
}

/** Placeholder for the 3D player: the mannequin assembles from primitives, then breathes. */
export const MannequinLoader = ({ size = 160, className }: MannequinLoaderProps) => (
  <div role="status" className={cn('grid place-items-center', className)}>
    <motion.svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden
      animate={{ scale: [1, 1.03, 1] }}
      transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
    >
      {PARTS.map((part, index) => {
        const motionProps = {
          initial: { opacity: 0, ...part.from },
          animate: { opacity: 1, x: 0, y: 0 },
          transition: { ...SPRING.gentle, delay: index * STAGGER.loose * 2 },
        };
        return part.kind === 'circle' ? (
          <motion.circle
            key={index}
            cx={part.cx}
            cy={part.cy}
            r={part.r}
            fill="var(--color-accent)"
            {...motionProps}
          />
        ) : (
          <motion.path
            key={index}
            d={part.d}
            stroke="var(--color-content-secondary)"
            strokeWidth={7}
            strokeLinecap="round"
            fill="none"
            {...motionProps}
          />
        );
      })}
    </motion.svg>
    <span className="sr-only">{t('player.loading')}</span>
  </div>
);
