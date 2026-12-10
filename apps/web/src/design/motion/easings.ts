/** Cubic-bezier easings. Mirrors `--ease-*` in app/styles/theme.css. */
export const EASING = {
  /** Most UI movement: quick start, long gentle settle. */
  standard: [0.2, 0, 0, 1],
  /** Hero moments and things entering the screen; slight overshoot. */
  emphasized: [0.3, 0, 0, 1.15],
  /** Things leaving the screen: accelerate away. */
  exit: [0.3, 0, 1, 1],
} as const satisfies Record<string, readonly [number, number, number, number]>;
