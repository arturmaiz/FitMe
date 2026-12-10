import { useMutation, useQueryClient } from '@tanstack/react-query';

import { queryKeys } from '@shared/api/queryKeys';
import type { TableRow } from '@shared/types/db';

import { completeOnboarding, saveHealthScreen, saveOnboardingProgress } from './onboarding.api';

/** Both mutations return the updated profile, so the cache is replaced instead of refetched. */
const useProfileMutation = <TInput>(
  mutationFn: (input: TInput) => Promise<TableRow<'profiles'>>,
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (profile) => {
      queryClient.setQueryData(queryKeys.profile, profile);
    },
  });
};

export const useSaveOnboardingProgress = () => useProfileMutation(saveOnboardingProgress);
export const useSaveHealthScreen = () => useProfileMutation(saveHealthScreen);

export const useCompleteOnboarding = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: completeOnboarding,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.profile }),
        queryClient.invalidateQueries({ queryKey: queryKeys.goals }),
      ]);
    },
  });
};
