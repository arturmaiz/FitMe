import { Link } from 'react-router';

import { Card } from '@design/primitives/Card';

interface StatCardProps {
  label: string;
  value: string;
  detail?: string | undefined;
  to: string;
}

export const StatCard = ({ label, value, detail, to }: StatCardProps) => (
  <Link
    to={to}
    className="block rounded-2xl focus-visible:outline-2 focus-visible:outline-[var(--color-accent)]"
  >
    <Card className="h-full transition-colors hover:bg-[var(--color-surface-2)]">
      <p className="text-xs tracking-wide text-[var(--color-content-muted)] uppercase">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums">{value}</p>
      {detail && <p className="mt-1 text-sm text-[var(--color-content-secondary)]">{detail}</p>}
    </Card>
  </Link>
);
