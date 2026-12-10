import { motion } from 'motion/react';
import { useEffect, useState, type ReactNode } from 'react';

import { fade } from '../../motion/variants';

interface DelayedFallbackProps {
  children: ReactNode;
  /** Fast loads finish before this and never flash a skeleton. */
  delayMs?: number;
}

/** Suspense fallback that waits ~150 ms before fading a skeleton in. */
export const DelayedFallback = ({ children, delayMs = 150 }: DelayedFallbackProps) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsVisible(true);
    }, delayMs);
    return () => {
      window.clearTimeout(timer);
    };
  }, [delayMs]);

  if (!isVisible) return null;
  return (
    <motion.div variants={fade} initial="initial" animate="animate">
      {children}
    </motion.div>
  );
};
