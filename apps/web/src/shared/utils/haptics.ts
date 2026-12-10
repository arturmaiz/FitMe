export type HapticPattern = 'tap' | 'success' | 'warning' | 'error';

const PATTERNS: Record<HapticPattern, number | number[]> = {
  tap: 10,
  success: [12, 40, 18],
  warning: [20, 60, 20],
  error: [30, 50, 30, 50, 30],
};

/** Vibrates where supported (Android Chrome); a silent no-op elsewhere, including iOS. */
export const haptic = (pattern: HapticPattern = 'tap'): void => {
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  try {
    navigator.vibrate(PATTERNS[pattern]);
  } catch {
    // Some browsers throw when vibration is blocked by permissions policy.
  }
};
