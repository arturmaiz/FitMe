import { motion, useMotionValue, useSpring, type HTMLMotionProps } from 'motion/react';
import { useState, type PointerEvent, type ReactNode } from 'react';

import { cn } from '@shared/utils/cn';

import { SPRING } from '../../motion/springs';
import { useReducedMotionPref } from '../../motion/useReducedMotionPref';

const ELEVATION = {
  0: 'bg-surface-1',
  1: 'bg-surface-1 shadow-1',
  2: 'bg-surface-2 shadow-2',
  3: 'bg-surface-3 shadow-3',
} as const;

interface CardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children?: ReactNode;
  elevation?: keyof typeof ELEVATION;
  /** Lifts on hover and shows a cursor-following spotlight (desktop). */
  isInteractive?: boolean;
  /** Subtle film grain for hero surfaces. */
  hasGrain?: boolean;
}

const SPOTLIGHT_SIZE = 320;

export const Card = ({
  elevation = 1,
  isInteractive = false,
  hasGrain = false,
  className,
  children,
  onPointerMove,
  ...rest
}: CardProps) => {
  const isReduced = useReducedMotionPref();
  const [isHovered, setIsHovered] = useState(false);
  const spotX = useSpring(useMotionValue(0), SPRING.gentle);
  const spotY = useSpring(useMotionValue(0), SPRING.gentle);

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event);
    if (!isInteractive || event.pointerType !== 'mouse') return;
    const rect = event.currentTarget.getBoundingClientRect();
    spotX.set(event.clientX - rect.left - SPOTLIGHT_SIZE / 2);
    spotY.set(event.clientY - rect.top - SPOTLIGHT_SIZE / 2);
  };

  return (
    <motion.div
      {...(isInteractive ? { whileTap: { scale: 0.99 } } : {})}
      {...(isInteractive && !isReduced ? { whileHover: { y: -3 } } : {})}
      transition={SPRING.gentle}
      onPointerMove={handlePointerMove}
      onHoverStart={() => {
        setIsHovered(true);
      }}
      onHoverEnd={() => {
        setIsHovered(false);
      }}
      className={cn(
        'relative overflow-hidden rounded-xl border border-border/60 p-5',
        ELEVATION[elevation],
        hasGrain && 'grain',
        className,
      )}
      {...rest}
    >
      {isInteractive && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 rounded-full"
          style={{
            x: spotX,
            y: spotY,
            width: SPOTLIGHT_SIZE,
            height: SPOTLIGHT_SIZE,
            background:
              'radial-gradient(circle, color-mix(in oklch, var(--color-accent) 14%, transparent), transparent 65%)',
          }}
          animate={{ opacity: isHovered ? 1 : 0 }}
        />
      )}
      {children}
    </motion.div>
  );
};
