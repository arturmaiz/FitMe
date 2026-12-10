import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@shared/api/queryKeys';

import { fetchTier } from './billing.api';

/** The user's tier. The UI only mirrors it; Edge Functions and RLS enforce it. */
export const useTier = () => useQuery({ queryKey: queryKeys.tier, queryFn: fetchTier });
