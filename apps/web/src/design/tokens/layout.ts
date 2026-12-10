/** Mirrors the radius and z-index tokens in `app/styles/theme.css`. */
export const RADIUS = { sm: 8, md: 12, lg: 16, xl: 24, '2xl': 32 } as const;

export const Z_INDEX = {
  base: 0,
  nav: 30,
  banner: 40,
  overlay: 50,
  modal: 60,
  toast: 70,
  tooltip: 80,
} as const;

/** Tailwind's default breakpoints (px); `lg` is where the sidebar replaces the bottom tabs. */
export const BREAKPOINT = { sm: 640, md: 768, lg: 1024, xl: 1280 } as const;

/** Minimum touch target in px (WCAG 2.2 target size, Apple HIG). */
export const MIN_TOUCH_TARGET = 44;
