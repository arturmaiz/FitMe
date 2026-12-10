import { useReducedMotion } from 'motion/react';
import { useContext } from 'react';

import { MotionPreferenceContext } from './motionPreference.context';

/**
 * True when motion should be reduced, from the in-app toggle or the system setting. Falls back to
 * the system setting outside the provider so primitives also work in isolation.
 */
export const useReducedMotionPref = (): boolean => {
  const context = useContext(MotionPreferenceContext);
  const systemReduced = useReducedMotion() ?? false;
  return context ? context.isReduced : systemReduced;
};
