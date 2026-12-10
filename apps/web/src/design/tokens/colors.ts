/**
 * TS mirror of the color roles in `app/styles/theme.css`, for places CSS variables cannot reach
 * directly (canvas, charts, 3D lighting). Prefer `cssVar()` so values follow the active theme.
 */
export const COLOR_ROLES = [
  'surface-0',
  'surface-1',
  'surface-2',
  'surface-3',
  'border',
  'content-primary',
  'content-secondary',
  'content-muted',
  'accent',
  'accent-strong',
  'on-accent',
  'success',
  'warning',
  'danger',
  'ring',
] as const;

export type ColorRole = (typeof COLOR_ROLES)[number];

export const ACTIVITIES = ['strength', 'running', 'yoga', 'pilates', 'hiit', 'mobility'] as const;

export type Activity = (typeof ACTIVITIES)[number];

export type ColorToken = ColorRole | `activity-${Activity}`;

/** Static fallbacks (dark theme) used before styles load or outside the DOM. */
export const DARK_PALETTE: Record<ColorToken, string> = {
  'surface-0': 'oklch(0.16 0.012 265)',
  'surface-1': 'oklch(0.2 0.014 265)',
  'surface-2': 'oklch(0.245 0.016 265)',
  'surface-3': 'oklch(0.29 0.018 265)',
  border: 'oklch(0.34 0.018 265)',
  'content-primary': 'oklch(0.97 0.005 265)',
  'content-secondary': 'oklch(0.8 0.012 265)',
  'content-muted': 'oklch(0.66 0.014 265)',
  accent: 'oklch(0.82 0.17 150)',
  'accent-strong': 'oklch(0.74 0.18 150)',
  'on-accent': 'oklch(0.2 0.04 150)',
  success: 'oklch(0.8 0.16 155)',
  warning: 'oklch(0.84 0.15 80)',
  danger: 'oklch(0.7 0.19 25)',
  ring: 'oklch(0.85 0.14 150)',
  'activity-strength': 'oklch(0.74 0.17 35)',
  'activity-running': 'oklch(0.78 0.15 230)',
  'activity-yoga': 'oklch(0.76 0.13 300)',
  'activity-pilates': 'oklch(0.78 0.14 350)',
  'activity-hiit': 'oklch(0.8 0.17 60)',
  'activity-mobility': 'oklch(0.8 0.13 185)',
};

/** `var(--color-…)` reference, usable in inline styles and SVG attributes. */
export const cssVar = (token: ColorToken): string => `var(--color-${token})`;

/** Resolves a token to its current computed value (canvas and WebGL cannot read CSS vars). */
export const resolveColor = (token: ColorToken): string => {
  if (typeof document === 'undefined') return DARK_PALETTE[token];
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(`--color-${token}`)
    .trim();
  return value === '' ? DARK_PALETTE[token] : value;
};
