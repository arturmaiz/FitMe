import { Link } from 'react-router';

import { Icon } from '@design/icons/Icon';

interface StatCardProps {
  label: string;
  value: string;
  detail?: string | undefined;
  to: string;
}

/**
 * The whole metric opens its corresponding training record.
 */
export const StatCard = ({ label, value, detail, to }: StatCardProps) => (
  <Link
    to={to}
    className="group bg-surface-1 border-border hover:border-accent/50 flex h-full flex-col gap-2 rounded-2xl border p-4 transition-colors"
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
