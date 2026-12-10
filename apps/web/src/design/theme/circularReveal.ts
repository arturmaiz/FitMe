import { flushSync } from 'react-dom';

import { DURATION } from '../motion';
import { EASING } from '../motion/easings';
import { type RevealOrigin } from './themeContext';

/**
 * Runs `update` inside a View Transition and reveals the new state as a circle growing from
 * `origin`. Falls back to an instant change where View Transitions are unsupported or motion is
 * reduced. The clip-path animation runs on the transition snapshot (compositor-only), which is the
 * one documented exception to the transform/opacity rule (docs/DESIGN.md).
 */
export const circularReveal = (
  update: () => void,
  origin: RevealOrigin | undefined,
  shouldReduceMotion: boolean,
): void => {
  if (!origin || shouldReduceMotion || !('startViewTransition' in document)) {
    update();
    return;
  }

  const root = document.documentElement;
  root.dataset['themeTransition'] = '';
  const transition = document.startViewTransition(() => {
    flushSync(update);
  });

  const radius = Math.hypot(
    Math.max(origin.x, window.innerWidth - origin.x),
    Math.max(origin.y, window.innerHeight - origin.y),
  );

  void transition.ready.then(() => {
    root.animate(
      {
        clipPath: [
          `circle(0px at ${origin.x}px ${origin.y}px)`,
          `circle(${radius}px at ${origin.x}px ${origin.y}px)`,
        ],
      },
      {
        duration: DURATION.slow * 1000,
        easing: `cubic-bezier(${EASING.standard.join(',')})`,
        pseudoElement: '::view-transition-new(root)',
      },
    );
  });

  void transition.finished.finally(() => {
    delete root.dataset['themeTransition'];
  });
};
