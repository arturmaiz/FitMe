export const SPEEDS = [0.5, 1] as const;
export type Speed = (typeof SPEEDS)[number];
