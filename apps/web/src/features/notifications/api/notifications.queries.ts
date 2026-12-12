import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { NotificationPrefs } from '@hayde/domain';

import { queryKeys } from '@shared/api/queryKeys';

import {
  disablePushOnDevice,
  enablePushOnDevice,
  fetchNotificationPrefs,
  fetchPushDevice,
  saveNotificationPrefs,
} from './notifications.api';

const SAVE_PREFS_KEY = ['save-notification-prefs'];

export const useNotificationPrefs = () =>
  useQuery({ queryKey: queryKeys.notificationPrefs, queryFn: fetchNotificationPrefs });

/** Optimistic: the switch moves at once and rolls back if the save fails. */
export const useSaveNotificationPrefs = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: SAVE_PREFS_KEY,
    mutationFn: saveNotificationPrefs,
    onMutate: async (next: NotificationPrefs) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.notificationPrefs });
      const previous = queryClient.getQueryData<NotificationPrefs>(queryKeys.notificationPrefs);
      queryClient.setQueryData(queryKeys.notificationPrefs, next);
      return { previous };
    },
    onError: (_error, _next, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.notificationPrefs, context.previous);
      }
    },
    onSuccess: (saved) => {
      // A newer change already moved the switches; this older answer must not undo it.
      if (queryClient.isMutating({ mutationKey: SAVE_PREFS_KEY }) > 1) return;
      queryClient.setQueryData(queryKeys.notificationPrefs, saved);
    },
  });
};

/** Whether this browser receives pushes for the signed-in user. */
export const usePushDevice = () =>
  useQuery({ queryKey: queryKeys.pushDevice, queryFn: fetchPushDevice, staleTime: Infinity });

export const useSetPushDevice = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (isOn: boolean) => (isOn ? enablePushOnDevice() : disablePushOnDevice()),
    onSuccess: (isOn) => {
      queryClient.setQueryData(queryKeys.pushDevice, isOn);
    },
  });
};
