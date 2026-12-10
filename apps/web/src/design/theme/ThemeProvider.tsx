import { useLayoutEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';

import { DURATION } from '../motion/durations';
import { EASING } from '../motion/easings';
import { useReducedMotionPref } from '../motion/useReducedMotionPref';
import { resolveColor } from '../tokens/colors';
import { startViewTransition } from '../transitions/startViewTransition';
import {
  THEME_STORAGE_KEY,
  ThemeContext,
  type RevealOrigin,
  type ThemePreference,
} from './theme.context';

const DARK_QUERY = '(prefers-color-scheme: dark)';

const subscribeSystem = (onChange: () => void) => {
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener('change', onChange);
  return () => {
    query.removeEventListener('change', onChange);
  };
};
const getSystemIsDark = () => window.matchMedia(DARK_QUERY).matches;

const readStored = (): ThemePreference => {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : 'system';
  } catch {
    return 'system';
  }
};

const revealFrom = ({ x, y }: RevealOrigin, transition: ViewTransition) => {
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  void transition.ready.then(() => {
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
      {
        duration: DURATION.hero * 1000,
        easing: `cubic-bezier(${EASING.emphasized.join(',')})`,
        pseudoElement: '::view-transition-new(root)',
      },
    );
  });
};

interface ThemeProviderProps {
  children: ReactNode;
}

/** Dark-first theming that follows the system unless the user picks a theme. */
export const ThemeProvider = ({ children }: ThemeProviderProps) => {
  const [preference, setPreferenceState] = useState<ThemePreference>(readStored);
  const systemIsDark = useSyncExternalStore(subscribeSystem, getSystemIsDark, () => true);
  const isReduced = useReducedMotionPref();
  const resolvedTheme = preference === 'system' ? (systemIsDark ? 'dark' : 'light') : preference;

  // Layout effect so the attribute changes inside the View Transition's synchronous update.
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset['theme'] = resolvedTheme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', resolveColor('surface-0'));
  }, [resolvedTheme]);

  const value = useMemo(
    () => ({
      preference,
      resolvedTheme,
      setPreference: (next: ThemePreference, origin?: RevealOrigin) => {
        try {
          localStorage.setItem(THEME_STORAGE_KEY, next);
        } catch {
          // Private mode: the choice still applies to this session.
        }
        const transition = startViewTransition(
          () => {
            setPreferenceState(next);
          },
          { isReduced: isReduced || !origin },
        );
        if (transition && origin) revealFrom(origin, transition);
      },
    }),
    [preference, resolvedTheme, isReduced],
  );

  return <ThemeContext value={value}>{children}</ThemeContext>;
};
