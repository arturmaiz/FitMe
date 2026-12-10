import { cn } from '@shared/utils/cn';

import type { ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  /** Right-aligned actions (icon buttons). */
  actions?: ReactNode;
  className?: string;
}

/** The one `h1` of a screen, with an optional subtitle and actions. */
export const PageHeader = ({ title, subtitle, actions, className }: PageHeaderProps) => (
  <header className={cn('flex items-start justify-between gap-4 pb-6', className)}>
    <div className="flex flex-col gap-1">
      <h1 className="text-headline font-semibold tracking-tight text-balance">{title}</h1>
      {subtitle !== undefined && <p className="text-body text-content-secondary">{subtitle}</p>}
    </div>
    {actions !== undefined && <div className="flex shrink-0 items-center gap-1">{actions}</div>}
  </header>
);
