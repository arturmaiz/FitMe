import { stagger, type Variants } from 'motion/react';

import { DURATION, exitDuration, STAGGER } from './durations';
import { EASING } from './easings';
import { SPRING } from './springs';

/*
 * Shared variants. Each one moves only `opacity` and transforms (x, y, scale). Under reduced
 * motion, MotionProvider sets MotionConfig to drop transform animations, so every variant
 * degrades to a plain fade with no extra code at the call site.
 */

export const fade: Variants = {
  initial: { opacity: 0 },
  enter: { opacity: 1, transition: { duration: DURATION.base, ease: EASING.standard } },
  exit: { opacity: 0, transition: { duration: exitDuration('base'), ease: EASING.exit } },
};

/** Content appearing in place: rises 8 px while fading in. */
export const fadeUp: Variants = {
  initial: { opacity: 0, y: 8 },
  enter: { opacity: 1, y: 0, transition: { duration: DURATION.base, ease: EASING.standard } },
  exit: { opacity: 0, y: -4, transition: { duration: exitDuration('quick'), ease: EASING.exit } },
};

/** Drill-down navigation: the new screen slides in from the side it logically lives on. */
export const slide: Variants = {
  initial: (direction: number) => ({ opacity: 0, x: 24 * direction }),
  enter: { opacity: 1, x: 0, transition: { duration: DURATION.base, ease: EASING.standard } },
  exit: (direction: number) => ({
    opacity: 0,
    x: -16 * direction,
    transition: { duration: exitDuration('quick'), ease: EASING.exit },
  }),
};

/** Modals rise and scale up slightly from below their final position. */
export const modalRise: Variants = {
  initial: { opacity: 0, y: 16, scale: 0.97 },
  enter: { opacity: 1, y: 0, scale: 1, transition: SPRING.gentle },
  exit: {
    opacity: 0,
    y: 8,
    scale: 0.98,
    transition: { duration: exitDuration('quick'), ease: EASING.exit },
  },
};

/** Something being added for the user's attention: a chip, a badge, a tick. */
export const pop: Variants = {
  initial: { opacity: 0, scale: 0.6 },
  enter: { opacity: 1, scale: 1, transition: SPRING.bouncy },
  exit: { opacity: 0, scale: 0.8, transition: { duration: exitDuration('quick') } },
};

/** Parent of a staggered list; pair it with `staggerItem` on the children. */
export const staggerContainer: Variants = {
  initial: {},
  enter: { transition: { delayChildren: stagger(STAGGER, { startDelay: 0.04 }) } },
  exit: { transition: { delayChildren: stagger(STAGGER / 2, { from: 'last' }) } },
};

export const staggerItem: Variants = fadeUp;
