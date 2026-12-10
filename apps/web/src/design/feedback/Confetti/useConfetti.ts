import { useCallback } from 'react';

import { useReducedMotionPref } from '../../motion';
import { readToken } from '../../tokens';

type Burst = 'celebrate' | 'pr';

/**
 * Canvas confetti for finished workouts, PRs and milestones. The library loads on first use, the
 * colours come from the active theme, and under reduced motion nothing fires (the caller's own
 * message still appears).
 */
export const useConfetti = () => {
  const { shouldReduceMotion } = useReducedMotionPref();

  return useCallback(
    async (burst: Burst = 'celebrate', origin?: { x: number; y: number }) => {
      if (shouldReduceMotion) return;
      // Offline before the chunk was cached: skip the decoration rather than throw.
      const loaded = await import('canvas-confetti').catch(() => null);
      if (!loaded) return;
      const confetti = loaded.default;
      const colors = [
        readToken('accent'),
        readToken('activity-hiit'),
        readToken('activity-running'),
        readToken('activity-pilates'),
      ].filter(Boolean);
      const shared = {
        colors,
        disableForReducedMotion: true,
        zIndex: 70,
        origin: origin ?? { x: 0.5, y: 0.7 },
      };

      if (burst === 'pr') {
        void confetti({
          ...shared,
          particleCount: 60,
          spread: 55,
          angle: 60,
          origin: { x: 0, y: 0.75 },
        });
        void confetti({
          ...shared,
          particleCount: 60,
          spread: 55,
          angle: 120,
          origin: { x: 1, y: 0.75 },
        });
        return;
      }
      void confetti({ ...shared, particleCount: 110, spread: 75, startVelocity: 42, ticks: 220 });
    },
    [shouldReduceMotion],
  );
};
