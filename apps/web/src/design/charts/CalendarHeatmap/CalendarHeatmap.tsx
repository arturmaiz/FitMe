import { useState } from 'react';

import { HEAT_LEVELS, heatColor, type HeatLevel } from '../../tokens';
import { ChartTooltip } from '../ChartTooltip';
import { useElementWidth } from '../useElementWidth';

export interface HeatCell {
  /** ISO date. */
  date: string;
  level: HeatLevel;
  /** Tooltip title, e.g. "Tue, Dec 3". */
  title: string;
  /** Tooltip value, e.g. "45 min · 1 workout". */
  value: string;
}

interface CalendarHeatmapProps {
  label: string;
  /** Columns of seven days, Monday first; null pads days outside the range. */
  weeks: readonly (readonly (HeatCell | null)[])[];
  /** A month name above the first week of each month, otherwise null. */
  monthLabels: readonly (string | null)[];
  lessLabel: string;
  moreLabel: string;
}

const GAP = 3;
const MAX_CELL = 22;

/**
 * Consistency calendar: one column per week, one cell per day, shaded on a one-hue sequential
 * scale. Hover shows the day; the table view lists every active day for keyboard and screen
 * reader users.
 */
export const CalendarHeatmap = ({
  label,
  weeks,
  monthLabels,
  lessLabel,
  moreLabel,
}: CalendarHeatmapProps) => {
  const { ref, width } = useElementWidth<HTMLDivElement>();
  const [active, setActive] = useState<{ cell: HeatCell; column: number } | null>(null);
  const cell = Math.max(
    4,
    Math.min(MAX_CELL, Math.floor((width - GAP * (weeks.length - 1)) / Math.max(weeks.length, 1))),
  );
  const step = cell + GAP;

  return (
    <div className="flex flex-col gap-3">
      <div
        ref={ref}
        className="relative"
        onPointerLeave={() => {
          setActive(null);
        }}
      >
        {width > 0 && (
          <div role="img" aria-label={label} className="flex flex-col gap-1">
            <div aria-hidden className="text-content-muted relative h-4 text-xs">
              {monthLabels.map((month, column) =>
                month ? (
                  <span key={column} className="absolute" style={{ left: column * step }}>
                    {month}
                  </span>
                ) : null,
              )}
            </div>
            <div className="flex" style={{ gap: GAP }}>
              {weeks.map((week, column) => (
                <div key={column} className="flex flex-col" style={{ gap: GAP }}>
                  {week.map((day, row) => (
                    <span
                      key={day?.date ?? `pad-${String(row)}`}
                      className="rounded-[3px] transition-opacity"
                      style={{
                        width: cell,
                        height: cell,
                        backgroundColor: day ? heatColor(day.level) : 'transparent',
                        opacity: active && day && active.cell.date !== day.date ? 0.7 : 1,
                      }}
                      onPointerEnter={() => {
                        setActive(day ? { cell: day, column } : null);
                      }}
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
        {active && (
          <div className="absolute inset-x-0 -top-14">
            <ChartTooltip
              title={active.cell.title}
              rows={[{ key: 'value', value: active.cell.value }]}
              x={active.column * step + cell / 2}
              width={width}
            />
          </div>
        )}
      </div>
      <div aria-hidden className="text-content-muted flex items-center gap-1.5 self-end text-xs">
        <span>{lessLabel}</span>
        {([0, ...HEAT_LEVELS] as const).map((level) => (
          <span
            key={level}
            className="size-2.5 rounded-[3px]"
            style={{ backgroundColor: heatColor(level) }}
          />
        ))}
        <span>{moreLabel}</span>
      </div>
    </div>
  );
};
