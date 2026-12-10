import { type ReactNode } from 'react';

import { Icon } from '../../icons/Icon';

interface ErrorStateProps {
  title: string;
  description?: string;
  /** Usually a "Try again" button. */
  action?: ReactNode;
}

/** Something failed: say what, without blame, and offer a way forward. Announced as an alert. */
export const ErrorState = ({ title, description, action }: ErrorStateProps) => (
  <div
    role="alert"
    className="border-danger/40 bg-danger/5 flex flex-col items-center gap-2 rounded-2xl border px-6 py-8 text-center"
  >
    <span className="bg-danger/15 text-danger flex size-11 items-center justify-center rounded-full">
      <Icon name="alert" size={22} />
    </span>
    <p className="mt-1 font-medium">{title}</p>
    {description && <p className="text-content-secondary max-w-sm text-sm">{description}</p>}
    {action && <div className="mt-2">{action}</div>}
  </div>
);
