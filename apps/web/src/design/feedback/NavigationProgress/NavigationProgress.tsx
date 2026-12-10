import { AnimatePresence, m } from 'motion/react';
import { useEffect, useState } from 'react';

import { DURATION, EASING } from '../../motion';

interface NavigationProgressProps {
  isActive: boolean;
  /** Wait this long (ms) before showing, so fast navigations show nothing at all. */
  delay?: number;
}

/**
 * A thin bar at the top while a route loads. It appears only after `delay` and then creeps
 * towards the end (scaleX), finishing quickly when the load completes.
 */
export const NavigationProgress = ({ isActive, delay = 150 }: NavigationProgressProps) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (!isActive) return;
    const timer = window.setTimeout(() => {
      setIsVisible(true);
    }, delay);
    return () => {
      window.clearTimeout(timer);
      setIsVisible(false);
    };
  }, [isActive, delay]);

  return (
    <AnimatePresence>
      {isActive && isVisible && (
        <m.div
          aria-hidden
          className="bg-accent fixed inset-x-0 top-0 z-(--z-toast) h-0.5 origin-left"
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 0.85, transition: { duration: 8, ease: [0.1, 0.6, 0.2, 1] } }}
          exit={{
            scaleX: 1,
            opacity: 0,
            transition: { duration: DURATION.base, ease: EASING.standard },
          }}
        />
      )}
    </AnimatePresence>
  );
};
