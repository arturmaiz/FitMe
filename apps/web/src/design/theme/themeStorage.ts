export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'hayde.theme';
const QUERY = '(prefers-color-scheme: light)';

export const readThemePreference = (): ThemePreference => {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === 'light' || stored === 'dark' ? stored : 'system';
};

export const writeThemePreference = (preference: ThemePreference): void => {
  if (preference === 'system') localStorage.removeItem(STORAGE_KEY);
  else localStorage.setItem(STORAGE_KEY, preference);
};

export const systemTheme = (): ResolvedTheme =>
  window.matchMedia(QUERY).matches ? 'light' : 'dark';

export const subscribeToSystemTheme = (onChange: () => void): (() => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => {
    media.removeEventListener('change', onChange);
  };
};

export const resolveTheme = (preference: ThemePreference, system: ResolvedTheme): ResolvedTheme =>
  preference === 'system' ? system : preference;

/** Writes the theme to <html> and the browser chrome colour. Safe to call before React mounts. */
export const applyTheme = (theme: ResolvedTheme): void => {
  const root = document.documentElement;
  root.dataset['theme'] = theme;
  const surface = getComputedStyle(root).getPropertyValue('--color-surface-0').trim();
  let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.append(meta);
  }
  if (surface) meta.content = surface;
};

/** Applies the stored theme synchronously; main.tsx calls it before the first render. */
export const applyStoredTheme = (): void => {
  applyTheme(resolveTheme(readThemePreference(), systemTheme()));
};
