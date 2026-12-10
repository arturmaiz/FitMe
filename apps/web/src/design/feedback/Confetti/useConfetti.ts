import { useCallback } from 'react';

import { useReducedMotionPref } from '../../motion/useReducedMotionPref';
import { fireConfetti, type ConfettiKind } from './fireConfetti';

/** Returns a `celebrate(kind)` function that respects the reduced-motion preference. */
export const useConfetti = (): ((kind?: ConfettiKind) => void) => {
  const isReduced = useReducedMotionPref();
  return useCallback(
    (kind: ConfettiKind = 'workout') => {
      void fireConfetti(kind, isReduced);
    },
    [isReduced],
  );
};
