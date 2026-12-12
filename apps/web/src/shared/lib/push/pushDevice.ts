import { env } from '@shared/config/env';

import { getServiceWorkerRegistration } from '../pwa/registerServiceWorker';

/**
 * What this device can do about push right now:
 * - `unsupported`: the browser has no Web Push.
 * - `needs_install`: iPhone or iPad Safari, where push works only from the Home Screen app.
 * - `unconfigured`: this build has no VAPID key.
 * - `denied` / `prompt` / `granted`: the browser's notification permission.
 */
export type PushAvailability =
  'unsupported' | 'needs_install' | 'unconfigured' | 'denied' | 'prompt' | 'granted';

export interface DeviceSubscription {
  endpoint: string;
  p256dh: string;
  auth: string;
}

const isIos = (): boolean =>
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

const isStandalone = (): boolean =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;

export const getPushAvailability = (): PushAvailability => {
  const hasPush =
    'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  if (isIos() && !isStandalone()) return 'needs_install';
  if (!hasPush) return 'unsupported';
  if (!env.VITE_VAPID_PUBLIC_KEY) return 'unconfigured';
  if (Notification.permission === 'denied') return 'denied';
  return Notification.permission === 'granted' ? 'granted' : 'prompt';
};

const toBase64Url = (buffer: ArrayBuffer | null): string => {
  if (!buffer) return '';
  let binary = '';
  for (const byte of new Uint8Array(buffer)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};

const fromBase64Url = (value: string): Uint8Array<ArrayBuffer> => {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
};

const toDeviceSubscription = (subscription: PushSubscription): DeviceSubscription => ({
  endpoint: subscription.endpoint,
  p256dh: toBase64Url(subscription.getKey('p256dh')),
  auth: toBase64Url(subscription.getKey('auth')),
});

const requireRegistration = async (): Promise<ServiceWorkerRegistration> => {
  const registration = await getServiceWorkerRegistration();
  if (!registration) throw new Error('push_unavailable');
  return registration;
};

/** This browser's current subscription, if it has one. */
export const getDeviceSubscription = async (): Promise<DeviceSubscription | null> => {
  const registration = await getServiceWorkerRegistration(1500);
  const subscription = await registration?.pushManager.getSubscription();
  return subscription ? toDeviceSubscription(subscription) : null;
};

/** Asks for permission (from a tap) and subscribes. Throws `permission_denied` on a refusal. */
export const subscribeDevice = async (): Promise<DeviceSubscription> => {
  const key = env.VITE_VAPID_PUBLIC_KEY;
  if (!key) throw new Error('push_unavailable');
  if ((await Notification.requestPermission()) !== 'granted') {
    throw new Error('permission_denied');
  }
  const registration = await requireRegistration();
  const subscription =
    (await registration.pushManager.getSubscription()) ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: fromBase64Url(key),
    }));
  return toDeviceSubscription(subscription);
};

/** Unsubscribes this browser. Returns the endpoint it had, so the server row can go too. */
export const unsubscribeDevice = async (): Promise<string | null> => {
  const registration = await getServiceWorkerRegistration(1500);
  const subscription = await registration?.pushManager.getSubscription();
  if (!subscription) return null;
  await subscription.unsubscribe();
  return subscription.endpoint;
};

/** Shows a local notification through the service worker, to preview how they look. */
export const showTestNotification = async (title: string, body: string): Promise<void> => {
  const registration = await requireRegistration();
  await registration.showNotification(title, {
    body,
    icon: '/icons/icon-192.png',
    badge: '/icons/badge-96.png',
    tag: 'test',
    data: { url: '/profile' },
  });
};
