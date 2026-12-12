import { m } from 'motion/react';

import { Icon } from '@design/icons/Icon';
import { pop } from '@design/motion';
import { t } from '@shared/i18n/t';

/** The fixed red-flag notice the server adds before the coach replies. Never from the model. */
export const SafetyNote = ({ content }: { content: string }) => (
  <m.div
    variants={pop}
    initial="initial"
    animate="enter"
    role="note"
    className="border-warning/50 bg-warning/10 flex gap-3 rounded-2xl border p-4"
  >
    <Icon name="alert" className="text-warning shrink-0" />
    <div className="flex flex-col gap-1">
      <p className="text-sm font-semibold">{t('coach.safetyTitle')}</p>
      <p className="text-content-secondary text-sm leading-relaxed">{content}</p>
    </div>
  </m.div>
);
