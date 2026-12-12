import { m } from 'motion/react';

import { SPRING } from '@design/motion';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

import type { CoachAllowance } from '../../model/coach.types';

/** Free users' weekly messages as a row of pips that empty as they're used. */
export const AllowanceMeter = ({ allowance }: { allowance: CoachAllowance }) => {
  const left = Math.max(allowance.limit - allowance.used, 0);
  return (
    <p className="text-content-secondary flex items-center gap-2 text-xs" aria-live="polite">
      <span aria-hidden className="flex gap-1">
        {Array.from({ length: allowance.limit }, (_, index) => (
          <m.span
            key={index}
            initial={false}
            animate={{ scale: index < left ? 1 : 0.6, opacity: index < left ? 1 : 0.35 }}
            transition={SPRING.bouncy}
            className={cn('size-2 rounded-full', index < left ? 'bg-accent' : 'bg-content-muted')}
          />
        ))}
      </span>
      {t('coach.allowance', { n: left, limit: allowance.limit })}
    </p>
  );
};
