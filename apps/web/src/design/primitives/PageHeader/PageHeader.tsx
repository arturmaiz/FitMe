import { type ReactNode } from 'react';

interface PageHeaderProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export const PageHeader = ({ title, description, action }: PageHeaderProps) => (
  <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 className="type-display text-3xl">{title}</h1>
      {description && <p className="text-content-secondary mt-2 max-w-prose">{description}</p>}
    </div>
    {action}
  </header>
);
