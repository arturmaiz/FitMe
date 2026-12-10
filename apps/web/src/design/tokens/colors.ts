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
  | 'success'
  | 'warning'
  | 'danger'
  | `activity-${ActivityHue}`;

/** Resolved value of a colour token in the current theme, e.g. for a canvas fill. */
export const readToken = (token: ColorToken): string =>
  getComputedStyle(document.documentElement).getPropertyValue(`--color-${token}`).trim();
