import { AnimatePresence, m } from 'motion/react';

import { Icon } from '../../icons/Icon';
import { SPRING } from '../../motion';

interface OfflineBannerProps {
  isOnline: boolean;
  message: string;
}

/** A small pill under the top edge while offline. It never blocks content or input. */
export const OfflineBanner = ({ isOnline, message }: OfflineBannerProps) => (
  <div
    aria-live="polite"
    className="pointer-events-none fixed inset-x-0 top-[max(0.75rem,env(safe-area-inset-top))] z-(--z-toast) flex justify-center"
  >
    <AnimatePresence>
      {!isOnline && (
        <m.p
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={SPRING.gentle}
          className="glass border-border text-content-primary shadow-2 flex items-center gap-2 rounded-full border px-4 py-2 text-sm"
        >
          <Icon name="offline" size={16} className="text-warning" />
          {message}
        </m.p>
      )}
    </AnimatePresence>
  </div>
);
