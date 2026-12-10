import { m } from 'motion/react';

import { Icon } from '@design/icons/Icon';
import { fadeUp } from '@design/motion';
import { t } from '@shared/i18n/t';

/** Shown as soon as any screening answer is "yes". */
export const RedFlagNotice = () => (
  <m.div
    variants={fadeUp}
    initial="initial"
    animate="enter"
    exit="exit"
    className="border-warning bg-warning/10 flex gap-3 rounded-2xl border p-4"
  >
    <Icon name="alert" className="text-warning mt-0.5" />
    <div className="flex flex-col gap-1">
      <p className="font-medium">{t('onboarding.screen.redFlagTitle')}</p>
      <p className="text-content-secondary text-sm">{t('onboarding.screen.redFlagBody')}</p>
    </div>
  </m.div>
);
