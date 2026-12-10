/**
 * Hayde's service worker: precaches the app shell (so the app opens offline and logged workouts
 * wait in the outbox), and shows Web Push notifications. Built by vite-plugin-pwa
 * (`injectManifest`); it has its own tsconfig because it runs in a worker, not a window.
 */
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute,
} from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';

import { parsePushPayload, safeAppUrl } from './pushPayload';

declare const self: ServiceWorkerGlobalScope & { __WB_MANIFEST: (string | { url: string })[] };

precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

// Every in-app route is the single-page shell.
registerRoute(new NavigationRoute(createHandlerBoundToURL('/index.html')));

// The page asks a waiting worker to take over once the user accepts the update.
self.addEventListener('message', (event) => {
  if ((event.data as { type?: unknown } | null)?.type === 'SKIP_WAITING') void self.skipWaiting();
});

self.addEventListener('push', (event) => {
  const payload = parsePushPayload(event.data?.text() ?? null);
  if (!payload) return;
  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      tag: payload.tag,
      icon: '/icons/pwa-192.png',
      badge: '/icons/pwa-192.png',
      data: { url: payload.url },
    }),
  );
});

// Focus an open window on the notification's page, or open one.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = safeAppUrl(
    (event.notification.data as { url?: unknown } | null)?.url,
    self.location.origin,
  );
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const existing = windows.find(
        (client) => new URL(client.url).origin === self.location.origin,
      );
      if (existing) {
        await existing.focus();
        await existing.navigate(url);
        return;
      }
      await self.clients.openWindow(url);
    })(),
  );
});
