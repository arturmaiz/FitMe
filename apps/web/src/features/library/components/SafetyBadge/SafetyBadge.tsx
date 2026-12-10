import type { SafetyStatus } from '@hayde/domain';

import { Icon } from '@design/icons/Icon';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

/** "Not for you right now" or "Go easy". Nothing for exercises that are simply allowed. */
export const SafetyBadge = ({ status }: { status: SafetyStatus }) =>
  status === 'allowed' ? null : (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
        status === 'blocked'
          ? 'bg-[oklch(from_var(--color-danger)_l_c_h/0.15)] text-(--color-danger)'
          : 'bg-[oklch(from_var(--color-warning)_l_c_h/0.15)] text-(--color-warning)',
      )}
    >
      <Icon name={status === 'blocked' ? 'alert' : 'info'} size={14} />
      {t(status === 'blocked' ? 'library.blocked' : 'library.caution')}
    </span>
  );
