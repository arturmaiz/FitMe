import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { queryKeys } from '@shared/api/queryKeys';

import { fetchActivePlan, fetchPlanJob, startPlanGeneration, subscribeToPlanJob } from './plan.api';

import type { PlanJob } from '../model/plan.types';

/** Realtime pushes stage changes; this slow poll only covers a dropped connection. */
const JOB_POLL_MS = 3000;

const isFinished = (job: PlanJob | undefined) => job?.status === 'done' || job?.status === 'failed';

export const useActivePlan = () =>
  useQuery({ queryKey: queryKeys.activePlan, queryFn: fetchActivePlan });

export const useStartPlanGeneration = () => useMutation({ mutationFn: startPlanGeneration });

/** Follows a generation job live. Once it is done, the active plan is refetched. */
export const usePlanJob = (jobId: string) => {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.planJob(jobId),
    queryFn: () => fetchPlanJob(jobId),
    refetchInterval: (current) => (isFinished(current.state.data) ? false : JOB_POLL_MS),
  });

  useEffect(
    () =>
      subscribeToPlanJob(jobId, () => {
        void queryClient.invalidateQueries({ queryKey: queryKeys.planJob(jobId) });
      }),
    [jobId, queryClient],
  );

  const isDone = query.data?.status === 'done';
  useEffect(() => {
    if (isDone) void queryClient.invalidateQueries({ queryKey: queryKeys.activePlan });
  }, [isDone, queryClient]);

  return query;
};
