import { useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { useSession } from '@features/auth';
import { queryKeys } from '@shared/api/queryKeys';

import { flushFoodLogOutbox } from '../api/foodLogOutbox';

/** Sends food logged offline when the page opens and whenever the connection comes back. */
export const useFoodLogSync = () => {
  const { session } = useSession();
  const queryClient = useQueryClient();
  const userId = session?.user.id;

  useEffect(() => {
    if (!userId) return;
    const flush = () => {
      void flushFoodLogOutbox(userId).then((saved) => {
        if (saved > 0) void queryClient.invalidateQueries({ queryKey: queryKeys.nutrition });
      });
    };
    flush();
    window.addEventListener('online', flush);
    return () => {
      window.removeEventListener('online', flush);
    };
  }, [userId, queryClient]);
};
