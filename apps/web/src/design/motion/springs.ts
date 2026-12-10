import { type Transition } from 'motion/react';

/** Physical springs for interactive feedback (press, drag, toggles, layout pills). */
export const SPRING = {
  /** Buttons, toggles, active pills: fast with no visible wobble. */
  snappy: { type: 'spring', stiffness: 520, damping: 38, mass: 0.8 },
  /** Sheets, cards, layout changes: smooth and settled. */
  gentle: { type: 'spring', stiffness: 260, damping: 30, mass: 1 },
  /** Celebrations and pops: a visible, playful overshoot. */
  bouncy: { type: 'spring', stiffness: 400, damping: 16, mass: 0.9 },
} as const satisfies Record<string, Transition>;
