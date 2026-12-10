import { createContext } from 'react';

export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

export interface RevealOrigin {
  x: number;
  y: number;
}

export interface ThemeContextValue {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  /** Pass the toggle's center as `origin` to reveal the new theme in a circle from there. */
  setPreference: (preference: ThemePreference, origin?: RevealOrigin) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);

/** Read by the no-flash snippet in index.html too; keep the key in sync. */
export const THEME_STORAGE_KEY = 'hayde.theme';
