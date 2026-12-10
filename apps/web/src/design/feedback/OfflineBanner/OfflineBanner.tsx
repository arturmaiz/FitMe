import { CloudOff, RefreshCw } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

import { t } from '@shared/i18n/t';

import { DURATION } from '../../motion/durations';
import { EASING } from '../../motion/easings';

interface OfflineBannerProps {
  isOffline: boolean;
  /** Number of actions queued while offline; shows a syncing indicator once back online. */
  pendingCount?: number;
}

/** Subtle top banner for offline mode and queued-action syncing. */
export const OfflineBanner = ({ isOffline, pendingCount = 0 }: OfflineBannerProps) => {
  const isSyncing = !isOffline && pendingCount > 0;
  const isShown = isOffline || isSyncing;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-0 z-(--z-banner) flex justify-center pt-[calc(var(--safe-top)+8px)]"
    >
      <AnimatePresence>
        {isShown && (
          <motion.div
            initial={{ opacity: 0, y: -24 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: { duration: DURATION.base, ease: EASING.emphasized },
            }}
            exit={{
              opacity: 0,
              y: -16,
              transition: { duration: DURATION.quick, ease: EASING.exit },
            }}
            className="glass flex items-center gap-2 rounded-full border border-border px-4 py-2 text-caption font-medium text-content-secondary shadow-2"
          >
            {isOffline ? (
              <CloudOff aria-hidden size={16} className="text-warning" />
            ) : (
              <RefreshCw aria-hidden size={16} className="animate-spin text-accent" />
            )}
            {isOffline ? t('offline.banner') : t('offline.syncing', { count: pendingCount })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
