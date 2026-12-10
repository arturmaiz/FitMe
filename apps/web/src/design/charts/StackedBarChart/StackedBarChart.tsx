import { scaleBand, scaleLinear } from '@visx/scale';
import { m } from 'motion/react';
import { useState } from 'react';

import { DURATION, EASING, STAGGER } from '../../motion';
import { ChartAxes } from '../ChartAxes';
import { CHART_MARGIN, nearestIndex, nextChartIndex } from '../chartKeys';
import { ChartTooltip } from '../ChartTooltip';
import { useElementWidth } from '../useElementWidth';
import { columnPath } from './columnPath';

export interface StackedBar {
  key: string;
  /** Axis and tooltip label, e.g. the week's start date. */
  label: string;
  values: Readonly<Record<string, number>>;
}

export interface StackedSeries {
  key: string;
  label: string;
  color: string;
}

interface StackedBarChartProps {
  label: string;
  bars: readonly StackedBar[];
  /** Stack order, bottom-up. Colours follow the series, never its rank. */
  series: readonly StackedSeries[];
  formatValue: (value: number) => string;
  totalLabel: string;
  height?: number;
}

const MAX_BAR = 24;
const GAP = 2;
const MAX_X_LABELS = 6;

/**
 * Columns stacked by series: at most 24 px wide, a 2 px surface gap between segments, a rounded
 * cap on top and a square foot on the baseline. Each column's whole band is its hit target.
 */
export const StackedBarChart = ({
  label,
  bars,
  series,
  formatValue,
  totalLabel,
  height = 220,
}: StackedBarChartProps) => {
  const { ref, width } = useElementWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const margin = { ...CHART_MARGIN, right: 12 };

  const totals = bars.map((bar) =>
    series.reduce((sum, item) => sum + (bar.values[item.key] ?? 0), 0),
  );
  const xScale = scaleBand({
    domain: bars.map((bar) => bar.key),
    range: [margin.left, Math.max(width - margin.right, margin.left + 1)],
    paddingInner: 0.3,
    paddingOuter: 0.15,
  });
  const yScale = scaleLinear({
    domain: [0, Math.max(...totals, 1)],
    range: [height - margin.bottom, margin.top],
    nice: true,
  });
  const barWidth = Math.min(MAX_BAR, xScale.bandwidth());
  const centres = bars.map((bar) => (xScale(bar.key) ?? 0) + xScale.bandwidth() / 2);
  const every = Math.ceil(bars.length / MAX_X_LABELS);
  const activeBar = active === null ? undefined : bars[active];

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- explorable by pointer and arrow keys; every value is also in the table view
    <div
      ref={ref}
      role="img"
      aria-label={label}
      tabIndex={bars.length > 0 ? 0 : -1}
      className="relative touch-pan-y rounded-lg focus-visible:outline-2"
      style={{ height }}
      onKeyDown={(event) => {
        const next = nextChartIndex(event, active, bars.length);
        if (next === undefined) return;
        event.preventDefault();
        setActive(next);
      }}
      onBlur={() => {
        setActive(null);
      }}
      onPointerMove={(event) => {
        if (bars.length === 0) return;
        setActive(
          nearestIndex(centres, event.clientX - event.currentTarget.getBoundingClientRect().left),
        );
      }}
      onPointerLeave={() => {
        setActive(null);
      }}
    >
      {width > 0 && (
        <svg width={width} height={height} aria-hidden>
          <ChartAxes
            width={width}
            height={height}
            margin={margin}
            yTicks={yScale.ticks(4).map((tick) => ({
              key: String(tick),
              position: yScale(tick),
              label: formatValue(tick),
            }))}
            xTicks={bars
              .map((bar, index) => ({
                key: bar.key,
                position: centres[index] ?? 0,
                label: bar.label,
              }))
              .filter((_, index) => (bars.length - 1 - index) % every === 0)}
          />
          {bars.map((bar, index) => {
            const x = (centres[index] ?? 0) - barWidth / 2;
            const visible = series.filter((item) => (bar.values[item.key] ?? 0) > 0);
            let top = yScale(0);
            return (
              <g key={bar.key} opacity={active === null || active === index ? 1 : 0.55}>
                <m.g
                  style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }}
                  initial={{ scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{
                    duration: DURATION.slow,
                    ease: EASING.standard,
                    delay: index * STAGGER,
                  }}
                >
                  {visible.map((item, segment) => {
                    const value = bar.values[item.key] ?? 0;
                    const bottom = top;
                    const isTop = segment === visible.length - 1;
                    const segmentTop = bottom - (yScale(0) - yScale(value));
                    top = segmentTop;
                    const gap = isTop ? 0 : GAP;
                    return (
                      <path
                        key={item.key}
                        d={columnPath(
                          x,
                          segmentTop + gap,
                          barWidth,
                          bottom - segmentTop - gap,
                          isTop,
                        )}
                        fill={item.color}
                      />
                    );
                  })}
                </m.g>
              </g>
            );
          })}
        </svg>
      )}
      {activeBar && (
        <ChartTooltip
          title={activeBar.label}
          x={centres[active ?? 0] ?? 0}
          width={width}
          rows={[
            ...series
              .filter((item) => (activeBar.values[item.key] ?? 0) > 0)
              .reverse()
              .map((item) => ({
                key: item.key,
                label: item.label,
                color: item.color,
                value: formatValue(activeBar.values[item.key] ?? 0),
              })),
            { key: 'total', label: totalLabel, value: formatValue(totals[active ?? 0] ?? 0) },
          ]}
        />
      )}
      <p className="sr-only" aria-live="polite">
        {activeBar ? `${activeBar.label}: ${formatValue(totals[active ?? 0] ?? 0)}` : ''}
      </p>
    </div>
  );
};
