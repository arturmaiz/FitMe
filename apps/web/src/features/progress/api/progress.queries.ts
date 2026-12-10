import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@shared/api/queryKeys';
import { useInvalidatingMutation } from '@shared/api/useInvalidatingMutation';

import {
  createBodyMetric,
  deleteBodyMetric,
  fetchBodyMetrics,
  updateBodyMetric,
} from './progress.api';

const KEYS = [queryKeys.bodyMetrics];

export const useBodyMetrics = () =>
  useQuery({ queryKey: queryKeys.bodyMetrics, queryFn: fetchBodyMetrics });

export const useCreateBodyMetric = () => useInvalidatingMutation(createBodyMetric, KEYS);
export const useUpdateBodyMetric = () => useInvalidatingMutation(updateBodyMetric, KEYS);
export const useDeleteBodyMetric = () => useInvalidatingMutation(deleteBodyMetric, KEYS);
