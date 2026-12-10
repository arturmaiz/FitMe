import { useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useSyncExternalStore } from 'react';

import { useSession } from '@features/auth';
import { queryKeys } from '@shared/api/queryKeys';
import { useOnlineStatus } from '@shared/hooks/useOnlineStatus';

import { flushOutbox, outboxStore } from '../api/outbox.api';

/**
 * Keeps the offline outbox draining: on mount, whenever the connection comes back and whenever a
 * workout is queued while online. Mounted once, by <WorkoutSync> in the app shell.
 */
export const useWorkoutSync = (): void => {
  const { session } = useSession();
  const userId = session?.user.id;
  const isOnline = useOnlineStatus();
  const queryClient = useQueryClient();
  const entries = useSyncExternalStore(outboxStore.subscribe, outboxStore.get);
  const pending = entries.filter((entry) => entry.userId === userId).length;

  const flush = useCallback(async () => {
    if (!userId) return;
    const saved = await flushOutbox(userId);
    if (saved === 0) return;
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.workouts }),
      queryClient.invalidateQueries({ queryKey: queryKeys.progress }),
    ]);
  }, [queryClient, userId]);

  useEffect(() => {
    if (isOnline && pending > 0) void flush();
  }, [flush, isOnline, pending]);
};

/** How many of the user's finished workouts are still waiting to reach the server. */
export const usePendingWorkouts = (): number => {
  const { session } = useSession();
  const entries = useSyncExternalStore(outboxStore.subscribe, outboxStore.get);
  return entries.filter((entry) => entry.userId === session?.user.id).length;
};
