import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { NotificationPrefs } from '@hayde/domain';

import { queryKeys } from '@shared/api/queryKeys';

import { fetchNotificationPrefs, saveNotificationPrefs } from './notifications.api';

export const useNotificationPrefs = () =>
  useQuery({ queryKey: queryKeys.notificationPrefs, queryFn: fetchNotificationPrefs });

/** Saves on every change: the new value shows at once and rolls back if the save fails. */
export const useSaveNotificationPrefs = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveNotificationPrefs,
    onMutate: async (next: NotificationPrefs) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.notificationPrefs });
      const previous = queryClient.getQueryData<NotificationPrefs>(queryKeys.notificationPrefs);
      queryClient.setQueryData(queryKeys.notificationPrefs, next);
      return { previous };
    },
    onError: (_error, _next, context) => {
      if (context?.previous)
        queryClient.setQueryData(queryKeys.notificationPrefs, context.previous);
    },
    onSuccess: (saved) => {
      queryClient.setQueryData(queryKeys.notificationPrefs, saved);
    },
  });
};
