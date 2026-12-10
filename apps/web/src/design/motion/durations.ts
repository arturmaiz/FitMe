/** Durations in seconds (Motion's unit). Mirrors the `--duration-*` CSS variables. */
export const DURATION = {
  instant: 0.1,
  quick: 0.18,
  base: 0.26,
  slow: 0.42,
  hero: 0.6,
} as const;

/** Delay between list items: 30–40 ms keeps a list reading as one gesture. */
export const STAGGER = { tight: 0.03, base: 0.035, loose: 0.04 } as const;
