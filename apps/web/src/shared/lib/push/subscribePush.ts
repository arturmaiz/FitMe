import { getServiceWorkerRegistration } from '../pwa/registerServiceWorker';

/** The parts of a browser push subscription the server stores. */
export interface PushDevice {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export type PushPermission = NotificationPermission | 'unsupported';

export const isPushSupported = (): boolean =>
  'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

export const pushPermission = (): PushPermission =>
  isPushSupported() ? Notification.permission : 'unsupported';

const base64UrlToBytes = (value: string): Uint8Array<ArrayBuffer> => {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64 + '='.repeat((4 - (base64.length % 4)) % 4));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
};

const bytesToBase64Url = (buffer: ArrayBuffer | null): string =>
  buffer
    ? btoa(String.fromCharCode(...new Uint8Array(buffer)))
        .replace(/\+/g, '-')
        .replace(/\//g, '_')
        .replace(/=+$/, '')
    : '';

const toDevice = (subscription: PushSubscription): PushDevice => ({
  endpoint: subscription.endpoint,
  p256dh: bytesToBase64Url(subscription.getKey('p256dh')),
  auth: bytesToBase64Url(subscription.getKey('auth')),
});

const sameKey = (subscription: PushSubscription, publicKey: string): boolean => {
  const current = subscription.options.applicationServerKey;
  return current !== null && bytesToBase64Url(current) === publicKey.replace(/=+$/, '');
};

/**
 * This browser's subscription for the app's current VAPID key, or null. A subscription made
 * with an old key can't receive anything, so it is dropped.
 */
export const currentPushDevice = async (publicKey: string): Promise<PushDevice | null> => {
  if (!isPushSupported()) return null;
  const registration = await getServiceWorkerRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  if (!subscription) return null;
  if (sameKey(subscription, publicKey)) return toDevice(subscription);
  await subscription.unsubscribe();
  return null;
};

/** Asks for permission (from a user gesture) and subscribes this browser. */
export const subscribePush = async (publicKey: string): Promise<PushDevice> => {
  if (!isPushSupported()) throw new Error('push_unsupported');
  const permission = await Notification.requestPermission();
  if (permission !== 'granted') throw new Error('push_permission_denied');
  const registration = await navigator.serviceWorker.ready;
  const existing = await currentPushDevice(publicKey);
  if (existing) return existing;
  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: base64UrlToBytes(publicKey),
  });
  return toDevice(subscription);
};

/** Unsubscribes this browser; resolves with the endpoint that was removed, if any. */
export const unsubscribePush = async (): Promise<string | null> => {
  const registration = await getServiceWorkerRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  if (!subscription) return null;
  await subscription.unsubscribe();
  return subscription.endpoint;
};
