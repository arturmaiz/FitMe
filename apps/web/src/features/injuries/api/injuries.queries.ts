import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@shared/api/queryKeys';
import { useInvalidatingMutation } from '@shared/api/useInvalidatingMutation';

import {
  createHealthCondition,
  deleteHealthCondition,
  fetchHealthConditions,
  updateHealthCondition,
} from './injuries.api';

const KEYS = [queryKeys.healthConditions];

export const useHealthConditions = () =>
  useQuery({ queryKey: queryKeys.healthConditions, queryFn: fetchHealthConditions });

export const useCreateHealthCondition = () => useInvalidatingMutation(createHealthCondition, KEYS);
export const useUpdateHealthCondition = () => useInvalidatingMutation(updateHealthCondition, KEYS);
export const useDeleteHealthCondition = () => useInvalidatingMutation(deleteHealthCondition, KEYS);
