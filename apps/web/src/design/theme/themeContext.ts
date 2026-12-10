import { createContext } from 'react';

import { type ResolvedTheme, type ThemePreference } from './themeStorage';

/** Where the switch was triggered, so the new theme can reveal from that point. */
export interface RevealOrigin {
  x: number;
  y: number;
}

export interface ThemeContextValue {
  preference: ThemePreference;
  theme: ResolvedTheme;
  setPreference: (preference: ThemePreference, origin?: RevealOrigin) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);
