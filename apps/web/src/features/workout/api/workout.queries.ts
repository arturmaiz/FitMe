import { useQuery } from '@tanstack/react-query';

import { queryKeys } from '@shared/api/queryKeys';
import { useInvalidatingMutation } from '@shared/api/useInvalidatingMutation';

import { deleteWorkout, fetchWorkout, fetchWorkouts, saveWorkout } from './workout.api';

const KEYS = [queryKeys.workouts, queryKeys.progress];

export const useWorkouts = () => useQuery({ queryKey: queryKeys.workouts, queryFn: fetchWorkouts });

export const useWorkout = (id: string | undefined) =>
  useQuery({
    queryKey: queryKeys.workout(id ?? 'new'),
    queryFn: () => fetchWorkout(id ?? ''),
    enabled: id !== undefined,
  });

export const useSaveWorkout = () => useInvalidatingMutation(saveWorkout, KEYS);
export const useDeleteWorkout = () => useInvalidatingMutation(deleteWorkout, KEYS);
