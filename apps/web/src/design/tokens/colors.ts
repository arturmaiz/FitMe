/**
 * TS mirror of the colour tokens in app/styles/theme.css, for places CSS variables can't reach
 * directly (canvas confetti, chart libraries, 3D lighting). Prefer `readToken()` at runtime so the
 * value always matches the active theme; the constants are fallbacks and documentation.
 */
export const ACTIVITY_HUES = {
  strength: 'oklch(0.72 0.17 35)',
  running: 'oklch(0.75 0.14 235)',
  yoga: 'oklch(0.76 0.13 300)',
  pilates: 'oklch(0.78 0.12 340)',
  hiit: 'oklch(0.8 0.16 70)',
  mobility: 'oklch(0.78 0.13 190)',
} as const;

export type ActivityHue = keyof typeof ACTIVITY_HUES;

/** CSS variable for an activity's hue, for inline styles: `style={{ color: activityColor(a) }}`. */
export const activityColor = (activity: ActivityHue): string => `var(--color-activity-${activity})`;

/**
 * Chart series slots, mirroring `--color-chart-1…6`. The order is validated for colour-blind
 * separation of neighbours, so a chart takes slots in sequence and never cycles them.
 */
export const CHART_SLOTS = [1, 2, 3, 4, 5, 6] as const;
export type ChartSlot = (typeof CHART_SLOTS)[number];

export const chartColor = (slot: ChartSlot): string => `var(--color-chart-${String(slot)})`;

/**
 * Each activity's fixed chart slot, so an activity keeps its colour in every chart whatever else
 * is shown. Stacks follow this order bottom-up.
 */
export const ACTIVITY_CHART_SLOT = {
  running: 1,
  strength: 2,
  mobility: 3,
  hiit: 4,
  pilates: 5,
  yoga: 6,
} as const satisfies Record<ActivityHue, ChartSlot>;

export const activityChartColor = (activity: ActivityHue): string =>
  chartColor(ACTIVITY_CHART_SLOT[activity]);

/** Sequential heat levels (`--color-heat-1…5`); level 0 means none and uses the surface. */
export const HEAT_LEVELS = [1, 2, 3, 4, 5] as const;
export type HeatLevel = 0 | (typeof HEAT_LEVELS)[number];

export const heatColor = (level: HeatLevel): string =>
  level === 0 ? 'var(--color-surface-2)' : `var(--color-heat-${String(level)})`;

export type ColorToken =
  | 'surface-0'
  | 'surface-1'
  | 'surface-2'
  | 'surface-3'
  | 'border'
  | 'content-primary'
  | 'content-secondary'
  | 'content-muted'
  | 'accent'
  | 'care'
  | 'success'
  | 'warning'
  | 'danger'
  | `activity-${ActivityHue}`;

/** Resolved value of a colour token in the current theme, e.g. for a canvas fill. */
export const readToken = (token: ColorToken): string =>
  getComputedStyle(document.documentElement).getPropertyValue(`--color-${token}`).trim();
