import { resolveColor } from '../../tokens/colors';

import type { CreateTypes } from 'canvas-confetti';

let instance: CreateTypes | null = null;

/**
 * Lazily loads canvas-confetti and draws on our own canvas without a worker, so it needs no
 * `blob:` worker source in the CSP. Skips entirely under reduced motion.
 */
const getInstance = async (): Promise<CreateTypes> => {
  if (instance) return instance;
  const { create } = await import('canvas-confetti');
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText =
    'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:var(--z-toast)';
  document.body.append(canvas);
  instance = create(canvas, { resize: true, useWorker: false, disableForReducedMotion: true });
  return instance;
};

export type ConfettiKind = 'workout' | 'pr' | 'milestone';

/** Celebrates a finished workout, a personal record or a milestone. */
export const fireConfetti = async (
  kind: ConfettiKind = 'workout',
  isReduced = false,
): Promise<void> => {
  if (isReduced) return;
  const confetti = await getInstance();
  const colors = [
    resolveColor('accent'),
    resolveColor('activity-hiit'),
    resolveColor('activity-running'),
    resolveColor('activity-pilates'),
  ];
  const base = { colors, disableForReducedMotion: true, ticks: 220, scalar: 0.9 };

  if (kind === 'workout') {
    await confetti({
      ...base,
      particleCount: 90,
      spread: 75,
      startVelocity: 42,
      origin: { y: 0.7 },
    });
    return;
  }
  const side = { ...base, particleCount: 55, spread: 60, startVelocity: 55 };
  await Promise.all([
    confetti({ ...side, angle: 60, origin: { x: 0, y: 0.75 } }),
    confetti({ ...side, angle: 120, origin: { x: 1, y: 0.75 } }),
    ...(kind === 'milestone'
      ? [
          confetti({
            ...base,
            particleCount: 40,
            spread: 120,
            shapes: ['star'],
            origin: { y: 0.4 },
          }),
        ]
      : []),
  ]);
};
