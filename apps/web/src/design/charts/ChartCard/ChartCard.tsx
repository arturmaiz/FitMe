import { type ReactNode, useState } from 'react';

import { cn } from '@shared/utils/cn';

import { Card } from '../../primitives/Card';

interface ChartCardProps {
  title: string;
  /** What is plotted and any caveat, shown under the title so it travels with the chart. */
  description?: string | undefined;
  legend?: ReactNode;
  /** Extra control beside the title, e.g. an exercise picker. */
  action?: ReactNode;
  table: ReactNode;
  showTableLabel: string;
  showChartLabel: string;
  /** Holds the previous render at reduced opacity while new data loads: no skeleton flash. */
  isRefreshing?: boolean;
  children: ReactNode;
}

/** A chart with its title, legend and a switch to its table view. */
export const ChartCard = ({
  title,
  description,
  legend,
  action,
  table,
  showTableLabel,
  showChartLabel,
  isRefreshing = false,
  children,
}: ChartCardProps) => {
  const [isTable, setIsTable] = useState(false);

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="font-semibold">{title}</h3>
          {description && <p className="text-content-secondary text-sm">{description}</p>}
        </div>
        <div className="flex items-center gap-2">
          {action}
          <button
            type="button"
            aria-pressed={isTable}
            onClick={() => {
              setIsTable((value) => !value);
            }}
            className="text-content-secondary hover:bg-surface-2 hover:text-content-primary min-h-9 rounded-lg px-3 text-sm transition-colors"
          >
            {isTable ? showChartLabel : showTableLabel}
          </button>
        </div>
      </div>
      {legend}
      <div
        className={cn(
          'transition-opacity duration-(--duration-base)',
          isRefreshing && 'opacity-50',
        )}
      >
        {isTable ? table : children}
      </div>
    </Card>
  );
};
