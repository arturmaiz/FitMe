import { registerSW } from 'virtual:pwa-register';

/**
 * Registers the service worker (production builds only). A new version waits until the user
 * accepts it through `onUpdateReady`, so the app never reloads in the middle of a workout.
 */
export const registerServiceWorker = (onUpdateReady: (applyUpdate: () => void) => void): void => {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const updateServiceWorker = registerSW({
    immediate: true,
    onNeedRefresh: () => {
      onUpdateReady(() => {
        void updateServiceWorker(true);
      });
    },
  });
};

/** The active registration, or null where there is none (dev, unsupported browsers). */
export const getServiceWorkerRegistration = async (): Promise<ServiceWorkerRegistration | null> => {
  if (!('serviceWorker' in navigator)) return null;
  return (await navigator.serviceWorker.getRegistration()) ?? null;
};
