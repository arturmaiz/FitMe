import { stagger, type Variants } from 'motion/react';

import { DURATION, STAGGER } from './durations';
import { EASING } from './easings';

/*
 * Shared variants. Only opacity and transforms are animated. Under reduced motion, MotionConfig
 * drops the transforms, so every variant degrades to a fade. Enter is slower than exit.
 */

export const fade: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: DURATION.base, ease: EASING.standard } },
  exit: { opacity: 0, transition: { duration: DURATION.quick, ease: EASING.exit } },
};

/** Modals and cards rising into place. */
export const rise: Variants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0, transition: { duration: DURATION.slow, ease: EASING.emphasized } },
  exit: { opacity: 0, y: 8, transition: { duration: DURATION.quick, ease: EASING.exit } },
};

export const scaleIn: Variants = {
  initial: { opacity: 0, scale: 0.94 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { duration: DURATION.base, ease: EASING.emphasized },
  },
  exit: { opacity: 0, scale: 0.97, transition: { duration: DURATION.instant, ease: EASING.exit } },
};

export const listContainer: Variants = {
  initial: {},
  animate: { transition: { delayChildren: stagger(STAGGER.base, { startDelay: 0.02 }) } },
};

export const listItem: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0, transition: { duration: DURATION.base, ease: EASING.emphasized } },
  exit: { opacity: 0, transition: { duration: DURATION.instant } },
};

/** Inline error feedback: a short horizontal shake. */
export const shake: Variants = {
  idle: { x: 0 },
  shake: { x: [0, -6, 6, -4, 4, 0], transition: { duration: DURATION.slow } },
};

export type PageDirection = 'tab' | 'forward' | 'back';

/**
 * Route transitions follow spatial logic: tabs cross-fade with a slight lift, drill-downs slide in
 * from the right and back navigation from the left.
 */
export const page: Variants = {
  initial: (direction: PageDirection) =>
    direction === 'tab'
      ? { opacity: 0, y: 8 }
      : { opacity: 0, x: direction === 'forward' ? 32 : -32 },
  animate: {
    opacity: 1,
    x: 0,
    y: 0,
    transition: { duration: DURATION.base, ease: EASING.emphasized },
  },
  exit: (direction: PageDirection) => ({
    opacity: 0,
    ...(direction === 'tab' ? {} : { x: direction === 'forward' ? -16 : 16 }),
    transition: { duration: DURATION.quick, ease: EASING.exit },
  }),
};
