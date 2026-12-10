interface NavigatorWithStandalone {
  standalone?: boolean;
}

/** True when the app runs installed (from the home screen), not in a browser tab. */
export const isStandalone = (): boolean =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & NavigatorWithStandalone).standalone === true;

/** iPhone or iPad, including iPadOS, which reports itself as a Mac with touch. */
export const isIos = (): boolean =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1);
