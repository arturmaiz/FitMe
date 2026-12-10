import { useContext } from 'react';

import {
  MotionPreferenceContext,
  type MotionPreferenceContextValue,
} from './motionPreference.context';

export const useMotionPreference = (): MotionPreferenceContextValue => {
  const context = useContext(MotionPreferenceContext);
  if (!context) throw new Error('useMotionPreference must be used inside MotionPreferenceProvider');
  return context;
};
