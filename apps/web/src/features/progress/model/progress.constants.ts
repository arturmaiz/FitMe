/** The range filter above the charts. Every range-scoped chart reads the same one. */
export const PROGRESS_RANGES = [
  { value: '4w', days: 28 },
  { value: '12w', days: 84 },
  { value: '6m', days: 182 },
  { value: '1y', days: 364 },
] as const;

export type ProgressRange = (typeof PROGRESS_RANGES)[number]['value'];

export const DEFAULT_RANGE: ProgressRange = '12w';

export const rangeDays = (range: ProgressRange): number =>
  PROGRESS_RANGES.find((item) => item.value === range)?.days ?? 84;

/** Calendar shading by minutes trained that day (sequential levels 1–5). */
export const CALENDAR_MINUTE_STEPS = [20, 40, 60, 90] as const;

/** Muscle map shading by hard sets per week (sequential levels 1–5). */
export const WEEKLY_SET_STEPS = [4, 8, 12, 16] as const;
