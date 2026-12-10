import { m } from 'motion/react';
import { type ReactNode } from 'react';

import { fadeUp } from '../../motion';
import { EmptyIllustration, type IllustrationName } from './components/EmptyIllustration';

interface EmptyStateProps {
  title: string;
  description?: string;
  illustration?: IllustrationName;
  /** The next step, usually a primary Button. */
  action?: ReactNode;
}

/** Nothing here yet: an illustration, what this place is for, and the one thing to do next. */
export const EmptyState = ({
  title,
  description,
  illustration = 'generic',
  action,
}: EmptyStateProps) => (
  <m.div
    variants={fadeUp}
    initial="initial"
    animate="enter"
    className="border-border flex flex-col items-center gap-2 rounded-2xl border border-dashed px-6 py-10 text-center"
  >
    <EmptyIllustration name={illustration} />
    <p className="mt-2 font-medium">{title}</p>
    {description && <p className="text-content-secondary max-w-sm text-sm">{description}</p>}
    {action && <div className="mt-3">{action}</div>}
  </m.div>
);
