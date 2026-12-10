/**
 * Motion durations in seconds (Motion's unit). Mirrors `--duration-*` in app/styles/theme.css.
 * Enter uses the listed duration; exit uses `exitDuration()`, which is shorter.
 */
export const DURATION = {
  instant: 0.1,
  quick: 0.18,
  base: 0.26,
  slow: 0.42,
  hero: 0.64,
} as const;

export type DurationName = keyof typeof DURATION;

/** Exits are about 70% of the enter time, so leaving never feels sluggish. */
export const exitDuration = (name: DurationName): number => Math.round(DURATION[name] * 70) / 100;

/** Delay between list items in a stagger (30–40 ms per the choreography rules). */
export const STAGGER = 0.035;
