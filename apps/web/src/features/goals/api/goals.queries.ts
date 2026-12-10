import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@shared/api/queryKeys';
import { useInvalidatingMutation } from '@shared/api/useInvalidatingMutation';

import { createGoal, deleteGoal, fetchGoals, updateGoal } from './goals.api';

const KEYS = [queryKeys.goals];

export const useGoals = () => useQuery({ queryKey: queryKeys.goals, queryFn: fetchGoals });

export const useCreateGoal = () => useInvalidatingMutation(createGoal, KEYS);
export const useUpdateGoal = () => useInvalidatingMutation(updateGoal, KEYS);
export const useDeleteGoal = () => useInvalidatingMutation(deleteGoal, KEYS);
