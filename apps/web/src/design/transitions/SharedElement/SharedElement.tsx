import { motion, type HTMLMotionProps } from 'motion/react';

import { SPRING } from '../../motion/springs';

interface SharedElementProps extends HTMLMotionProps<'div'> {
  /**
   * Same id on both ends of a navigation (e.g. `workout-card-<id>` on the card and the session
   * header) and the element morphs between them.
   */
  sharedId: string;
}

/**
 * Shared-element morph built on Motion's `layoutId`: a workout card into the session screen, an
 * exercise thumbnail into the 3D player, a stat tile into its chart.
 */
export const SharedElement = ({ sharedId, transition, ...rest }: SharedElementProps) => (
  <motion.div layoutId={sharedId} transition={transition ?? SPRING.gentle} {...rest} />
);
