export interface AxisTick {
  key: string;
  /** Position along the axis in px, inside the plot. */
  position: number;
  label: string;
}

interface ChartAxesProps {
  width: number;
  height: number;
  margin: { top: number; right: number; bottom: number; left: number };
  yTicks: readonly AxisTick[];
  xTicks: readonly AxisTick[];
}

/**
 * Recessive axes: solid hairline gridlines one step off the surface, the baseline, and tick
 * labels in muted text. No axis lines beyond the baseline.
 */
export const ChartAxes = ({ width, height, margin, yTicks, xTicks }: ChartAxesProps) => {
  const plotRight = width - margin.right;
  const baseline = height - margin.bottom;
  return (
    <g aria-hidden className="text-content-muted" fontSize={11}>
      {yTicks.map((tick) => (
        <g key={tick.key}>
          <line
            x1={margin.left}
            x2={plotRight}
            y1={tick.position}
            y2={tick.position}
            stroke="var(--color-border)"
            strokeWidth={1}
            shapeRendering="crispEdges"
          />
          <text
            x={margin.left - 8}
            y={tick.position}
            textAnchor="end"
            dominantBaseline="middle"
            fill="currentColor"
            className="tabular-nums"
          >
            {tick.label}
          </text>
        </g>
      ))}
      <line
        x1={margin.left}
        x2={plotRight}
        y1={baseline}
        y2={baseline}
        stroke="var(--color-border-strong)"
        strokeWidth={1}
        shapeRendering="crispEdges"
      />
      {xTicks.map((tick) => (
        <text
          key={tick.key}
          x={tick.position}
          y={baseline + 17}
          textAnchor="middle"
          fill="currentColor"
        >
          {tick.label}
        </text>
      ))}
    </g>
  );
};
