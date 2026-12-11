import { Link } from 'react-router';

import { Icon } from '@design/icons/Icon';

interface StatCardProps {
  label: string;
  value: string;
  detail?: string | undefined;
  to: string;
}

/**
 * One line of the Today logbook: a ruled entry rather than a card, so the numbers read as a
 * record of the week. The whole entry is the link.
 */
export const StatCard = ({ label, value, detail, to }: StatCardProps) => (
  <Link
    to={to}
    className="group border-border hover:border-accent flex h-full flex-col gap-1 border-t-2 pt-3 pb-4 transition-colors"
  >
    <span className="text-content-secondary flex items-center justify-between text-sm">
      {label}
      <Icon
        name="chevronRight"
        size={16}
        className="text-content-muted group-hover:text-accent transition-colors"
      />
    </span>
    <span className="type-figure text-2xl">{value}</span>
    {detail && <span className="text-content-muted text-sm">{detail}</span>}
  </Link>
);
