import { DEFAULT_NOTIFICATION_PREFS, notificationPrefsSchema } from '@hayde/domain';
import type { NotificationPrefs } from '@hayde/domain';

import { unwrap } from '@shared/api/apiError';
import { supabase } from '@shared/api/supabaseClient';
import type { PushDevice } from '@shared/lib/push/subscribePush';

const PREF_COLUMNS =
  'inactivity, weekly_recap, milestone, plan_ready, quiet_start, quiet_end, reminder_hour, frequency';

/** The user's preferences; without a saved row, the defaults the server also uses. */
export const fetchNotificationPrefs = async (): Promise<NotificationPrefs> => {
  const row = unwrap(await supabase.from('notification_prefs').select(PREF_COLUMNS).maybeSingle());
  return row ? notificationPrefsSchema.parse(row) : DEFAULT_NOTIFICATION_PREFS;
};

/** Upserts the caller's row; `user_id` defaults to `auth.uid()` and RLS checks it. */
export const saveNotificationPrefs = async (prefs: NotificationPrefs): Promise<NotificationPrefs> =>
  notificationPrefsSchema.parse(
    unwrap(
      await supabase
        .from('notification_prefs')
        .upsert(prefs, { onConflict: 'user_id' })
        .select(PREF_COLUMNS)
        .single(),
    ),
  );

/** Saves this browser's subscription for the signed-in user (moving it from another account). */
export const registerPushDevice = async (device: PushDevice): Promise<void> => {
  unwrap(
    await supabase.rpc('register_push_subscription', {
      p_endpoint: device.endpoint,
      p_p256dh: device.p256dh,
      p_auth: device.auth,
      p_user_agent: navigator.userAgent.slice(0, 200),
    }),
  );
};

export const removePushDevice = async (endpoint: string): Promise<void> => {
  unwrap(await supabase.from('push_subscriptions').delete().eq('endpoint', endpoint));
};
