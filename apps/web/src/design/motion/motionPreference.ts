/** The in-app reduced-motion setting. `system` follows `prefers-reduced-motion`. */
export type MotionPreference = 'system' | 'reduce' | 'full';

const STORAGE_KEY = 'hayde.motion';
const QUERY = '(prefers-reduced-motion: reduce)';

export const readMotionPreference = (): MotionPreference => {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === 'reduce' || stored === 'full' ? stored : 'system';
};

export const writeMotionPreference = (preference: MotionPreference): void => {
  if (preference === 'system') localStorage.removeItem(STORAGE_KEY);
  else localStorage.setItem(STORAGE_KEY, preference);
};

export const systemPrefersReducedMotion = (): boolean => window.matchMedia(QUERY).matches;

export const subscribeToSystemMotion = (onChange: () => void): (() => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener('change', onChange);
  return () => {
    media.removeEventListener('change', onChange);
  };
};

export const resolveReducedMotion = (preference: MotionPreference, systemReduces: boolean) =>
  preference === 'reduce' || (preference === 'system' && systemReduces);
