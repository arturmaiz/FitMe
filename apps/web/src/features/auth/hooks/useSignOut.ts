import { useMutation, useQueryClient } from '@tanstack/react-query';

import { signOut } from '../api/auth.api';

export const useSignOut = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      queryClient.clear();
    },
  });
};
