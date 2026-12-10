import { type ReactNode } from 'react';

import { cn } from '@shared/utils/cn';

interface StateMessageProps {
  title: string;
  description?: string;
  tone?: 'neutral' | 'danger';
  action?: ReactNode;
}

/** Empty and error states: a title, an optional explanation and the next action. */
export const StateMessage = ({
  title,
  description,
  tone = 'neutral',
  action,
}: StateMessageProps) => (
  <div
    role={tone === 'danger' ? 'alert' : undefined}
    className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-[var(--color-border)] px-6 py-10 text-center"
  >
    <p className={cn('font-medium', tone === 'danger' && 'text-[var(--color-danger)]')}>{title}</p>
    {description && (
      <p className="max-w-sm text-sm text-[var(--color-content-secondary)]">{description}</p>
    )}
    {action && <div className="mt-2">{action}</div>}
  </div>
);
