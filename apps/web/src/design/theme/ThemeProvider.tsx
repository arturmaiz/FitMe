import {
  type ReactNode,
  useCallback,
  useLayoutEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';

import { useReducedMotionPref } from '../motion';
import { circularReveal } from './circularReveal';
import { type RevealOrigin, ThemeContext, type ThemeContextValue } from './themeContext';
import {
  applyTheme,
  readThemePreference,
  resolveTheme,
  subscribeToSystemTheme,
  systemTheme,
  type ThemePreference,
  writeThemePreference,
} from './themeStorage';

interface ThemeProviderProps {
  children: ReactNode;
}

/** Dark-first theme that follows the OS until the user picks one. Requires MotionProvider. */
export const ThemeProvider = ({ children }: ThemeProviderProps) => {
  const [preference, setPreferenceState] = useState<ThemePreference>(readThemePreference);
  const system = useSyncExternalStore(subscribeToSystemTheme, systemTheme);
  const theme = resolveTheme(preference, system);
  const { shouldReduceMotion } = useReducedMotionPref();

  useLayoutEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const setPreference = useCallback(
    (next: ThemePreference, origin?: RevealOrigin) => {
      writeThemePreference(next);
      circularReveal(
        () => {
          setPreferenceState(next);
          applyTheme(resolveTheme(next, systemTheme()));
        },
        origin,
        shouldReduceMotion,
      );
    },
    [shouldReduceMotion],
  );

  const value = useMemo<ThemeContextValue>(
    () => ({ preference, theme, setPreference }),
    [preference, theme, setPreference],
  );

  return <ThemeContext value={value}>{children}</ThemeContext>;
};
