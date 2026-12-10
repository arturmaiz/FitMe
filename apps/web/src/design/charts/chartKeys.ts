import type { KeyboardEvent } from 'react';

/**
 * Arrow-key navigation over a chart's data positions, shared by the line and bar charts. Returns
 * the next active index, or undefined when the key isn't one the chart handles.
 */
export const nextChartIndex = (
  event: KeyboardEvent,
  current: number | null,
  count: number,
): number | undefined => {
  if (count === 0) return undefined;
  const last = count - 1;
  switch (event.key) {
    case 'ArrowLeft':
      return Math.max(0, (current ?? last) - 1);
    case 'ArrowRight':
      return Math.min(last, (current ?? -1) + 1);
    case 'Home':
      return 0;
    case 'End':
      return last;
    default:
      return undefined;
  }
};

/** Index of the position closest to `x` in a sorted list of positions. */
export const nearestIndex = (positions: readonly number[], x: number): number => {
  let best = 0;
  positions.forEach((position, index) => {
    if (Math.abs(position - x) < Math.abs((positions[best] ?? 0) - x)) best = index;
  });
  return best;
};

/** Plot margins in px. The right margin leaves room for an end label. */
export const CHART_MARGIN = { top: 12, right: 52, bottom: 26, left: 56 } as const;
