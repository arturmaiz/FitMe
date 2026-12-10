/** Mirrors the z-index scale in app/styles/theme.css. */
export const Z_INDEX = {
  base: 0,
  sticky: 10,
  nav: 20,
  overlay: 40,
  sheet: 50,
  dialog: 60,
  toast: 70,
  tooltip: 80,
} as const;

/** Tailwind's default breakpoints, for JS media queries. */
export const BREAKPOINT = { sm: 640, md: 768, lg: 1024, xl: 1280 } as const;

/** Minimum touch target in CSS px (WCAG 2.2 target size, Apple HIG). */
export const TOUCH_TARGET = 44;
