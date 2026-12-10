import { m } from 'motion/react';
import { type ReactNode } from 'react';

import { fadeUp, slide } from '../../motion';

/**
 * `tab`: switching between top-level sections, a short rise and fade.
 * `forward` / `back`: drilling into or out of a detail, a slide from the side it lives on.
 */
export type NavDirection = 'tab' | 'forward' | 'back';

interface PageTransitionProps {
  /** Changes on every navigation, usually the pathname. */
  transitionKey: string;
  direction: NavDirection;
  children: ReactNode;
}

/**
 * Animates each new route in. Enter-only on purpose: the old page is gone the moment the new one
 * is ready, so a slow exit never delays content. Under reduced motion it becomes a plain fade.
 */
export const PageTransition = ({ transitionKey, direction, children }: PageTransitionProps) => (
  <m.div
    key={transitionKey}
    custom={direction === 'back' ? -1 : 1}
    variants={direction === 'tab' ? fadeUp : slide}
    initial="initial"
    animate="enter"
  >
    {children}
  </m.div>
);
