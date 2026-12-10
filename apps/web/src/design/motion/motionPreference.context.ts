import { createContext } from 'react';

/** `system` follows `prefers-reduced-motion`; the other two override it from the in-app toggle. */
export type MotionPreference = 'system' | 'reduce' | 'full';

export interface MotionPreferenceContextValue {
  preference: MotionPreference;
  setPreference: (preference: MotionPreference) => void;
  /** The effective result: true when animations should degrade to fades or instant changes. */
  isReduced: boolean;
}

export const MotionPreferenceContext = createContext<MotionPreferenceContextValue | null>(null);

export const MOTION_STORAGE_KEY = 'hayde.motion';
