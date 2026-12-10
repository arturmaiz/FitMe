import { type HTMLAttributes } from 'react';

import { cn } from '@shared/utils/cn';

export const Card = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      'rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-1)] p-4 sm:p-5',
      className,
    )}
    {...props}
  />
);
