import { m } from 'motion/react';

import { t } from '@shared/i18n/t';

/** Three dots that bob in turn while the coach starts its reply. */
export const TypingIndicator = () => (
  <span role="status" aria-label={t('coach.typing')} className="flex h-5 items-center gap-1 px-1">
    {[0, 1, 2].map((index) => (
      <m.span
        key={index}
        className="bg-content-muted size-1.5 rounded-full"
        animate={{ y: [0, -4, 0], opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 0.9, repeat: Infinity, delay: index * 0.15, ease: 'easeInOut' }}
      />
    ))}
  </span>
);
