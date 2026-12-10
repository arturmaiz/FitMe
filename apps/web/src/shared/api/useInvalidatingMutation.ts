import { type QueryKey, useMutation, useQueryClient } from '@tanstack/react-query';

/** A mutation that refetches the given queries once it succeeds. */
export const useInvalidatingMutation = <TVariables, TResult>(
  mutationFn: (variables: TVariables) => Promise<TResult>,
  invalidates: readonly QueryKey[],
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async () => {
      await Promise.all(invalidates.map((queryKey) => queryClient.invalidateQueries({ queryKey })));
    },
  });
};
