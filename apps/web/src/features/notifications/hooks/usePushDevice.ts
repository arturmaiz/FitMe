import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@shared/api/queryKeys';
import { env } from '@shared/config/env';
import {
  currentPushDevice,
  isPushSupported,
  type PushDevice,
  pushPermission,
  subscribePush,
  unsubscribePush,
} from '@shared/lib/push/subscribePush';

import { registerPushDevice, removePushDevice } from '../api/notifications.api';

const PUBLIC_KEY = env.VITE_VAPID_PUBLIC_KEY;

/**
 * Push on this browser. Reading the subscription also re-registers it with the server (once per
 * session), so a device that was cleaned up, or used by another account, starts receiving again.
 */
export const usePushDevice = () => {
  const queryClient = useQueryClient();
  const isConfigured = PUBLIC_KEY !== undefined;
  const isSupported = isPushSupported();

  const device = useQuery({
    queryKey: queryKeys.pushDevice,
    enabled: isConfigured && isSupported,
    staleTime: Infinity,
    queryFn: async (): Promise<PushDevice | null> => {
      if (!PUBLIC_KEY || pushPermission() !== 'granted') return null;
      const current = await currentPushDevice(PUBLIC_KEY);
      // Best effort: the settings card still shows the device if this fails offline.
      if (current) await registerPushDevice(current).catch(() => undefined);
      return current;
    },
  });

  const enable = useMutation({
    mutationFn: async () => {
      if (!PUBLIC_KEY) throw new Error('push_not_configured');
      const subscribed = await subscribePush(PUBLIC_KEY);
      await registerPushDevice(subscribed);
      return subscribed;
    },
    onSettled: (subscribed) => {
      queryClient.setQueryData(queryKeys.pushDevice, subscribed ?? null);
    },
  });

  const disable = useMutation({
    mutationFn: async () => {
      const endpoint = await unsubscribePush();
      if (endpoint) await removePushDevice(endpoint);
    },
    onSuccess: () => {
      queryClient.setQueryData(queryKeys.pushDevice, null);
    },
  });

  return {
    isConfigured,
    isSupported,
    permission: pushPermission(),
    isEnabled: Boolean(device.data),
    isPending: device.isPending && device.fetchStatus !== 'idle',
    enable,
    disable,
  };
};
