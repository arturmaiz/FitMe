import { m } from 'motion/react';

import { LogoMark } from '../../icons/LogoMark';
import { fade } from '../../motion';

interface SplashLoaderProps {
  /** Announced to screen readers, e.g. "Loading Hayde". */
  label: string;
}

/** App boot: the logo mark draws itself in, then breathes until the app is ready. */
export const SplashLoader = ({ label }: SplashLoaderProps) => (
  <m.div
    role="status"
    aria-label={label}
    variants={fade}
    initial="initial"
    animate="enter"
    exit="exit"
    className="bg-surface-0 fixed inset-0 z-(--z-overlay) flex items-center justify-center"
  >
    <m.div
      animate={{ scale: [1, 1.04, 1] }}
      transition={{ duration: 1.6, delay: 1.2, repeat: Infinity, ease: 'easeInOut' }}
    >
      <LogoMark size={72} shouldDraw />
    </m.div>
  </m.div>
);
