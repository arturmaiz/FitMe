export interface ChartLegendItem {
  key: string;
  label: string;
  color: string;
}

interface ChartLegendProps {
  items: readonly ChartLegendItem[];
  /** Mirrors the mark: a swatch for bars and areas, a short line for lines. */
  shape?: 'rect' | 'line';
}

/** Series legend. Text stays in text colours; the swatch beside it carries the identity. */
export const ChartLegend = ({ items, shape = 'rect' }: ChartLegendProps) => (
  <ul className="text-content-secondary flex flex-wrap gap-x-4 gap-y-1 text-xs">
    {items.map((item) => (
      <li key={item.key} className="flex items-center gap-1.5">
        <span
          aria-hidden
          className={shape === 'rect' ? 'size-2.5 rounded-sm' : 'h-0.5 w-3 rounded-full'}
          style={{ backgroundColor: item.color }}
        />
        {item.label}
      </li>
    ))}
  </ul>
);
