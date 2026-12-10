import { motion } from 'motion/react';

import { t } from '@shared/i18n/t';

import { LogoMark } from '../../icons/LogoMark';
import { DURATION } from '../../motion/durations';
import { EASING } from '../../motion/easings';

/** App boot: the logo mark draws itself in, then the wordmark fades up. */
export const SplashLoader = () => (
  <div role="status" className="fixed inset-0 z-(--z-modal) grid place-items-center bg-surface-0">
    <div className="flex flex-col items-center gap-4">
      <LogoMark size={72} isAnimated />
      <motion.span
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: DURATION.slow, ease: EASING.emphasized, delay: 0.7 }}
        className="text-title font-semibold tracking-tight"
      >
        {t('app.name')}
      </motion.span>
      <span className="sr-only">{t('common.loading')}</span>
    </div>
  </div>
);
