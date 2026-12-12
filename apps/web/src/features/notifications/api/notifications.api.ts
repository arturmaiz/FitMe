import {
  DEFAULT_NOTIFICATION_PREFS,
  type NotificationPrefs,
  notificationPrefsSchema,
} from '@hayde/domain';

import { unwrap } from '@shared/api/apiError';
import { supabase } from '@shared/api/supabaseClient';
import {
  type DeviceSubscription,
  getDeviceSubscription,
  subscribeDevice,
  unsubscribeDevice,
} from '@shared/lib/push/pushDevice';

const PREF_COLUMNS = 'inactivity, weekly_recap, milestone, plan_ready, quiet_start, quiet_end';

/** The user's switches; the defaults until they first change one. */
export const fetchNotificationPrefs = async (): Promise<NotificationPrefs> => {
  const row: unknown = unwrap(
    await supabase.from('notification_prefs').select(PREF_COLUMNS).maybeSingle(),
  );
  return row ? notificationPrefsSchema.parse(row) : DEFAULT_NOTIFICATION_PREFS;
};

export const saveNotificationPrefs = async (
  prefs: NotificationPrefs,
): Promise<NotificationPrefs> => {
  const row: unknown = unwrap(
    await supabase
      .from('notification_prefs')
      .upsert(notificationPrefsSchema.parse(prefs), { onConflict: 'user_id' })
      .select(PREF_COLUMNS)
      .single(),
  );
  return notificationPrefsSchema.parse(row);
};

const registerDevice = async (device: DeviceSubscription): Promise<void> => {
  unwrap(
    await supabase.rpc('register_push_subscription', {
      p_endpoint: device.endpoint,
      p_p256dh: device.p256dh,
      p_auth: device.auth,
      p_user_agent: navigator.userAgent.slice(0, 200),
    }),
  );
};

/** Whether this browser is subscribed. A live subscription is re-registered, in case it moved. */
export const fetchPushDevice = async (): Promise<boolean> => {
  const device = await getDeviceSubscription();
  if (device) await registerDevice(device);
  return device !== null;
};

/** Asks for permission, subscribes this browser and registers it for the signed-in user. */
export const enablePushOnDevice = async (): Promise<boolean> => {
  await registerDevice(await subscribeDevice());
  return true;
};

/** Unsubscribes this browser and forgets it on the server. */
export const disablePushOnDevice = async (): Promise<boolean> => {
  const endpoint = await unsubscribeDevice();
  if (endpoint) {
    unwrap(await supabase.from('push_subscriptions').delete().eq('endpoint', endpoint));
  }
  return false;
};
