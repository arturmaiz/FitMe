/** Short haptic patterns in ms. `navigator.vibrate` is a no-op where unsupported (iOS Safari). */
const PATTERNS: Record<'tap' | 'success' | 'warning', number | number[]> = {
  tap: 8,
  success: [12, 40, 18],
  warning: [20, 60, 20],
};

export type HapticPattern = keyof typeof PATTERNS;

export const haptic = (pattern: HapticPattern): void => {
  if (typeof navigator.vibrate !== 'function') return;
  if (document.documentElement.dataset['reducedMotion'] === 'true') return;
  navigator.vibrate(PATTERNS[pattern]);
};
