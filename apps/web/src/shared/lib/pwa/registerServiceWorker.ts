/**
 * Registers `/sw.js` (offline shell, Web Push and notification taps) after the page has loaded,
 * so it never competes with the first render. Production only: in development Vite serves
 * modules the worker's cache would get in the way of.
 */
export const registerServiceWorker = (): void => {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then(() => navigator.serviceWorker.ready)
      .then((registration) => {
        // Assets this page loaded before the worker took over, so they get cached too.
        const urls = performance
          .getEntriesByType('resource')
          .map((entry) => entry.name)
          .filter((url) => url.startsWith(`${window.location.origin}/assets/`));
        registration.active?.postMessage({ type: 'cache-assets', urls });
      })
      .catch((error: unknown) => {
        console.warn('Service worker registration failed', error);
      });
  });
};

/** The active registration, or null when none becomes ready within `timeoutMs`. */
export const getServiceWorkerRegistration = async (
  timeoutMs = 4000,
): Promise<ServiceWorkerRegistration | null> => {
  if (!('serviceWorker' in navigator)) return null;
  const timeout = new Promise<null>((resolve) => {
    setTimeout(() => {
      resolve(null);
    }, timeoutMs);
  });
  return Promise.race([navigator.serviceWorker.ready, timeout]);
};
