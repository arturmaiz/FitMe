type CubicBezier = [number, number, number, number];

/** Mirrors the `--ease-*` CSS variables. Enter with `emphasized`, leave with `exit`. */
export const EASING: Record<'standard' | 'emphasized' | 'exit', CubicBezier> = {
  standard: [0.2, 0, 0, 1],
  emphasized: [0.05, 0.7, 0.1, 1],
  exit: [0.3, 0, 0.8, 0.15],
};
