import { LazyMotion, MotionConfig } from 'motion/react';
import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';

import { MotionContext, type MotionContextValue } from './motionContext';
import {
  type MotionPreference,
  readMotionPreference,
  resolveReducedMotion,
  subscribeToSystemMotion,
  systemPrefersReducedMotion,
  writeMotionPreference,
} from './motionPreference';

// Motion's feature bundle loads after first paint, keeping it out of the initial JS.
const loadFeatures = () => import('./motionFeatures').then((module) => module.default);

interface MotionProviderProps {
  children: ReactNode;
}

/**
 * Owns the reduced-motion preference. Under reduced motion, Motion skips transform and layout
 * animations (opacity still fades), CSS sees `data-reduced-motion` on <html>, and components can
 * read `useReducedMotionPref()` for anything else (confetti, tickers, the 3D player).
 */
export const MotionProvider = ({ children }: MotionProviderProps) => {
  const [preference, setPreferenceState] = useState<MotionPreference>(readMotionPreference);
  const systemReduces = useSyncExternalStore(subscribeToSystemMotion, systemPrefersReducedMotion);
  const shouldReduceMotion = resolveReducedMotion(preference, systemReduces);

  useEffect(() => {
    document.documentElement.dataset['reducedMotion'] = String(shouldReduceMotion);
  }, [shouldReduceMotion]);

  const setPreference = useCallback((next: MotionPreference) => {
    writeMotionPreference(next);
    setPreferenceState(next);
  }, []);

  const value = useMemo<MotionContextValue>(
    () => ({ preference, shouldReduceMotion, setPreference }),
    [preference, shouldReduceMotion, setPreference],
  );

  return (
    <MotionContext value={value}>
      <LazyMotion features={loadFeatures} strict>
        <MotionConfig reducedMotion={shouldReduceMotion ? 'always' : 'never'}>
          {children}
        </MotionConfig>
      </LazyMotion>
    </MotionContext>
  );
};
