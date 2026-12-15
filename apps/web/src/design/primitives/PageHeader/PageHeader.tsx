import { type ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export const PageHeader = ({ title, description, action }: PageHeaderProps) => (
  <header className="border-border mb-7 flex flex-wrap items-center justify-between gap-4 border-b pb-5">
    <div>
      <h1 className="type-display text-3xl">{title}</h1>
      {description && (
        <p className="text-content-secondary mt-2 max-w-prose text-sm leading-relaxed">
          {description}
        </p>
      )}
    </div>
    {action}
  </header>
);
