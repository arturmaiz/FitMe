import { MotionConfig, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';

import {
  MOTION_STORAGE_KEY,
  MotionPreferenceContext,
  type MotionPreference,
} from './motionPreference.context';

const readStored = (): MotionPreference => {
  try {
    const value = localStorage.getItem(MOTION_STORAGE_KEY);
    return value === 'reduce' || value === 'full' ? value : 'system';
  } catch {
    return 'system';
  }
};

interface MotionPreferenceProviderProps {
  children: ReactNode;
}

/**
 * Combines `prefers-reduced-motion` with the in-app toggle, configures Motion accordingly and
 * mirrors the result on `<html data-reduced-motion>` so CSS animations follow it too.
 */
export const MotionPreferenceProvider = ({ children }: MotionPreferenceProviderProps) => {
  const [preference, setPreferenceState] = useState<MotionPreference>(readStored);
  const systemReduced = useReducedMotion() ?? false;
  const isReduced = preference === 'system' ? systemReduced : preference === 'reduce';

  useEffect(() => {
    const root = document.documentElement;
    if (preference === 'system') delete root.dataset['reducedMotion'];
    else root.dataset['reducedMotion'] = String(preference === 'reduce');
  }, [preference]);

  const value = useMemo(
    () => ({
      preference,
      isReduced,
      setPreference: (next: MotionPreference) => {
        setPreferenceState(next);
        try {
          localStorage.setItem(MOTION_STORAGE_KEY, next);
        } catch {
          // Storage can be unavailable (private mode); the choice still applies to this session.
        }
      },
    }),
    [preference, isReduced],
  );

  return (
    <MotionPreferenceContext value={value}>
      <MotionConfig reducedMotion={isReduced ? 'always' : 'never'}>{children}</MotionConfig>
    </MotionPreferenceContext>
  );
};
