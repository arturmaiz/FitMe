import { use } from 'react';

import { MotionContext, type MotionContextValue } from './motionContext';

/** Reduced-motion state and setter. Requires `MotionProvider` above it. */
export const useReducedMotionPref = (): MotionContextValue => {
  const value = use(MotionContext);
  if (!value) throw new Error('useReducedMotionPref must be used inside MotionProvider');
  return value;
};
