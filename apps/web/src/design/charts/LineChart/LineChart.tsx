import { curveMonotoneX } from '@visx/curve';
import { scaleLinear, scaleTime } from '@visx/scale';
import { AreaClosed, LinePath } from '@visx/shape';
import { m } from 'motion/react';
import { useState } from 'react';

import { parseIsoDate } from '@shared/utils/format/date';

import { DURATION, EASING, useReducedMotionPref } from '../../motion';
import { ChartAxes } from '../ChartAxes';
import { CHART_MARGIN, nearestIndex, nextChartIndex } from '../chartKeys';
import { ChartTooltip } from '../ChartTooltip';
import { useElementWidth } from '../useElementWidth';

export interface LinePoint {
  /** ISO date, YYYY-MM-DD. */
  date: string;
  value: number;
}

interface LineChartProps {
  /** Accessible name: what the chart shows. */
  label: string;
  points: readonly LinePoint[];
  /** The x range as ISO dates, so every chart under one filter shares it. */
  start: string;
  end: string;
  formatValue: (value: number) => string;
  formatDate: (date: Date) => string;
  formatTick: (date: Date) => string;
  color: string;
  /** Start the y axis at zero and wash the area under the line. Off for weights, paces, 1RMs. */
  isZeroBased?: boolean;
  /** Dots on every point, for sparse data such as runs. */
  hasDots?: boolean;
  height?: number;
}

/**
 * One series over time: a 2 px line that draws in, an end dot with its value, and a crosshair
 * that snaps to the nearest point on hover, touch or arrow keys.
 */
export const LineChart = ({
  label,
  points,
  start,
  end,
  formatValue,
  formatDate,
  formatTick,
  color,
  isZeroBased = false,
  hasDots = false,
  height = 200,
}: LineChartProps) => {
  const { ref, width } = useElementWidth<HTMLDivElement>();
  const { shouldReduceMotion } = useReducedMotionPref();
  const [active, setActive] = useState<number | null>(null);
  const margin = CHART_MARGIN;

  const data = points.map((point) => ({ date: parseIsoDate(point.date), value: point.value }));
  const values = data.map((point) => point.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const padding = max === min ? Math.max(Math.abs(max) * 0.1, 1) : (max - min) * 0.15;

  const xScale = scaleTime({
    domain: [parseIsoDate(start), parseIsoDate(end)],
    range: [margin.left, Math.max(width - margin.right, margin.left + 1)],
  });
  const yScale = scaleLinear({
    domain: isZeroBased ? [0, max * 1.1 || 1] : [min - padding, max + padding],
    range: [height - margin.bottom, margin.top],
    nice: true,
  });

  const xs = data.map((point) => xScale(point.date));
  const last = data.at(-1);
  const activePoint = active === null ? undefined : data[active];
  const yTicks = yScale.ticks(4).map((tick) => ({
    key: String(tick),
    position: yScale(tick),
    label: formatValue(tick),
  }));
  const xTicks = xScale.ticks(width < 420 ? 3 : 5).map((tick) => ({
    key: String(tick.getTime()),
    position: xScale(tick),
    label: formatTick(tick),
  }));

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- explorable by pointer and arrow keys; every value is also in the table view
    <div
      ref={ref}
      role="img"
      aria-label={label}
      tabIndex={data.length > 0 ? 0 : -1}
      className="relative touch-pan-y rounded-lg focus-visible:outline-2"
      style={{ height }}
      onKeyDown={(event) => {
        const next = nextChartIndex(event, active, data.length);
        if (next === undefined) return;
        event.preventDefault();
        setActive(next);
      }}
      onBlur={() => {
        setActive(null);
      }}
      onPointerMove={(event) => {
        if (data.length === 0) return;
        const x = event.clientX - event.currentTarget.getBoundingClientRect().left;
        setActive(nearestIndex(xs, x));
      }}
      onPointerLeave={() => {
        setActive(null);
      }}
    >
      {width > 0 && (
        <svg width={width} height={height} aria-hidden className="overflow-visible">
          <ChartAxes
            width={width}
            height={height}
            margin={margin}
            yTicks={yTicks}
            xTicks={xTicks}
          />
          {isZeroBased && (
            <AreaClosed
              data={data}
              x={(point) => xScale(point.date)}
              y={(point) => yScale(point.value)}
              yScale={yScale}
              curve={curveMonotoneX}
              fill={color}
              fillOpacity={0.1}
            />
          )}
          <LinePath
            data={data}
            x={(point) => xScale(point.date)}
            y={(point) => yScale(point.value)}
            curve={curveMonotoneX}
          >
            {({ path }) => (
              <m.path
                key={`${start}-${String(data.length)}`}
                d={path(data) ?? ''}
                fill="none"
                stroke={color}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={shouldReduceMotion ? false : { pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: DURATION.hero * 1.5, ease: EASING.standard }}
              />
            )}
          </LinePath>
          {hasDots &&
            data.map((point) => (
              <circle
                key={point.date.getTime()}
                cx={xScale(point.date)}
                cy={yScale(point.value)}
                r={4}
                fill={color}
                stroke="var(--color-surface-1)"
                strokeWidth={2}
              />
            ))}
          {activePoint && (
            <line
              x1={xScale(activePoint.date)}
              x2={xScale(activePoint.date)}
              y1={margin.top}
              y2={height - margin.bottom}
              stroke="var(--color-border-strong)"
              strokeWidth={1}
            />
          )}
          {(activePoint ?? last) && (
            <circle
              cx={xScale((activePoint ?? last)?.date ?? new Date())}
              cy={yScale((activePoint ?? last)?.value ?? 0)}
              r={5}
              fill={color}
              stroke="var(--color-surface-1)"
              strokeWidth={2}
            />
          )}
          {last && !activePoint && (
            <text
              x={xScale(last.date) + 9}
              y={yScale(last.value)}
              dominantBaseline="middle"
              fontSize={12}
              fontWeight={600}
              fill="var(--color-content-primary)"
              className="tabular-nums"
            >
              {formatValue(last.value)}
            </text>
          )}
        </svg>
      )}
      {activePoint && (
        <ChartTooltip
          title={formatDate(activePoint.date)}
          rows={[{ key: 'value', value: formatValue(activePoint.value) }]}
          x={xScale(activePoint.date)}
          width={width}
        />
      )}
      <p className="sr-only" aria-live="polite">
        {activePoint ? `${formatDate(activePoint.date)}: ${formatValue(activePoint.value)}` : ''}
      </p>
    </div>
  );
};
