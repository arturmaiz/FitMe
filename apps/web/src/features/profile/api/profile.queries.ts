import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { ProfileInput } from '@hayde/domain';

import { queryKeys } from '@shared/api/queryKeys';

import { fetchProfile, type Profile, setHealthConsent, updateProfile } from './profile.api';

export const useProfile = () => useQuery({ queryKey: queryKeys.profile, queryFn: fetchProfile });

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ProfileInput }) => updateProfile(id, input),
    onSuccess: (profile) => {
      queryClient.setQueryData<Profile>(queryKeys.profile, profile);
    },
  });
};

export const useSetHealthConsent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, hasConsent }: { id: string; hasConsent: boolean }) =>
      setHealthConsent(id, hasConsent),
    onSuccess: (profile) => {
      queryClient.setQueryData<Profile>(queryKeys.profile, profile);
    },
  });
};
