import { AnimatePresence, motion } from 'motion/react';

import { page, type PageDirection } from '../../motion/variants';

import type { ReactNode } from 'react';

interface PageTransitionProps {
  /** Changes on navigation, usually the pathname. */
  transitionKey: string;
  direction: PageDirection;
  children: ReactNode;
  className?: string;
}

/**
 * Animates route content: tabs cross-fade, drill-downs slide by direction. The outgoing page pops
 * out of layout, so the incoming one never waits and shared elements can morph between them.
 */
export const PageTransition = ({
  transitionKey,
  direction,
  children,
  className,
}: PageTransitionProps) => (
  <AnimatePresence mode="popLayout" initial={false} custom={direction}>
    <motion.div
      key={transitionKey}
      custom={direction}
      variants={page}
      initial="initial"
      animate="animate"
      exit="exit"
      className={className}
    >
      {children}
    </motion.div>
  </AnimatePresence>
);
