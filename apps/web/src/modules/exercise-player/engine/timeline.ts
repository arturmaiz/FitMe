import type { Phase } from './types';

/** Index of the phase active at loop position `t`. */
export const phaseIndexAt = (phases: readonly Phase[], t: number): number => {
  let active = 0;
  for (const [index, phase] of phases.entries()) if (phase.at <= t) active = index;
  return active;
};

/** Advances a looping position by `deltaSeconds` at `speed`. */
export const advance = (t: number, deltaSeconds: number, duration: number, speed: number) =>
  (t + (deltaSeconds * speed) / duration) % 1;
