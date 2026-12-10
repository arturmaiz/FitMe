import type { Transition } from 'motion/react';

/** Springs for direct manipulation and feedback: `snappy` for controls, `bouncy` for delight. */
export const SPRING = {
  snappy: { type: 'spring', stiffness: 520, damping: 34, mass: 0.8 },
  gentle: { type: 'spring', stiffness: 220, damping: 28 },
  bouncy: { type: 'spring', stiffness: 380, damping: 16 },
} as const satisfies Record<string, Transition>;
