export interface ChartTooltipRow {
  key: string;
  value: string;
  label?: string;
  /** Series colour, shown as a short line key. Omit for a single-series chart. */
  color?: string;
}

interface ChartTooltipProps {
  title: string;
  rows: readonly ChartTooltipRow[];
  /** Horizontal centre in px, relative to the chart; the tooltip is kept inside `width`. */
  x: number;
  width: number;
}

const TOOLTIP_WIDTH = 168;

/**
 * Hover and focus readout. Values lead and labels follow, the reverse of a legend, because the
 * reader already knows the series and wants the number. It only enhances: every value is also
 * in the chart's table view.
 */
export const ChartTooltip = ({ title, rows, x, width }: ChartTooltipProps) => {
  const left = Math.min(Math.max(x - TOOLTIP_WIDTH / 2, 0), Math.max(width - TOOLTIP_WIDTH, 0));
  return (
    <div
      aria-hidden
      className="border-border bg-surface-3 shadow-2 pointer-events-none absolute top-0 z-(--z-tooltip) rounded-xl border px-3 py-2 text-xs"
      style={{ width: TOOLTIP_WIDTH, transform: `translateX(${String(left)}px)` }}
    >
      <p className="text-content-muted mb-1">{title}</p>
      <ul className="flex flex-col gap-0.5">
        {rows.map((row) => (
          <li key={row.key} className="flex items-center gap-2">
            {row.color && (
              <span
                className="h-0.5 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: row.color }}
              />
            )}
            <span className="text-content-primary font-semibold tabular-nums">{row.value}</span>
            {row.label && <span className="text-content-secondary truncate">{row.label}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
};
