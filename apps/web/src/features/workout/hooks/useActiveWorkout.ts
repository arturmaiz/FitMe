import { useCallback, useSyncExternalStore } from 'react';

import { useSession } from '@features/auth';

import { activeWorkoutStore } from '../api/activeWorkout.store';

import type { ActiveWorkout } from '../model/activeWorkout.schema';

/**
 * The signed-in user's guided workout in progress, and a way to change it. Every change is
 * written to storage at once, so a reload resumes exactly where the user was.
 */
export const useActiveWorkout = () => {
  const { session } = useSession();
  const userId = session?.user.id;
  const stored = useSyncExternalStore(activeWorkoutStore.subscribe, activeWorkoutStore.get);
  const workout = stored && stored.userId === userId ? stored : null;

  const update = useCallback((change: (current: ActiveWorkout) => ActiveWorkout) => {
    const current = activeWorkoutStore.get();
    if (current) activeWorkoutStore.set(change(current));
  }, []);

  const replace = useCallback((next: ActiveWorkout | null) => {
    activeWorkoutStore.set(next);
  }, []);

  return { workout, userId, update, replace };
};
