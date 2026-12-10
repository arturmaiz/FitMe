import { createContext } from 'react';

import { type MotionPreference } from './motionPreference';

export interface MotionContextValue {
  preference: MotionPreference;
  /** The effective answer: the in-app setting, or the OS setting when it is `system`. */
  shouldReduceMotion: boolean;
  setPreference: (preference: MotionPreference) => void;
}

export const MotionContext = createContext<MotionContextValue | null>(null);
