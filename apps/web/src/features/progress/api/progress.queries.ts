import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { queryKeys } from '@shared/api/queryKeys';
import { useInvalidatingMutation } from '@shared/api/useInvalidatingMutation';

import {
  createBodyMetric,
  deleteBodyMetric,
  fetchBodyMetrics,
  fetchDailyTotals,
  fetchMilestones,
  fetchMuscles,
  fetchPersonalRecords,
  fetchProgressSummary,
  fetchRuns,
  fetchStrength,
  markMilestonesSeen,
  updateBodyMetric,
} from './progress.api';

const KEYS = [queryKeys.bodyMetrics];

export const useBodyMetrics = () =>
  useQuery({ queryKey: queryKeys.bodyMetrics, queryFn: fetchBodyMetrics });

export const useCreateBodyMetric = () => useInvalidatingMutation(createBodyMetric, KEYS);
export const useUpdateBodyMetric = () => useInvalidatingMutation(updateBodyMetric, KEYS);
export const useDeleteBodyMetric = () => useInvalidatingMutation(deleteBodyMetric, KEYS);

export const useProgressSummary = () =>
  useQuery({ queryKey: queryKeys.progressSummary, queryFn: fetchProgressSummary });

// Range-scoped queries keep the previous range on screen while the next one loads, so a filter
// change dims the charts instead of flashing skeletons.

export const useDailyTotals = (days: number) =>
  useQuery({
    queryKey: queryKeys.progressDaily(days),
    queryFn: () => fetchDailyTotals(days),
    placeholderData: keepPreviousData,
  });

export const useStrength = (days: number, isEnabled: boolean) =>
  useQuery({
    queryKey: queryKeys.progressStrength(days),
    queryFn: () => fetchStrength(days),
    placeholderData: keepPreviousData,
    enabled: isEnabled,
  });

export const useRuns = (days: number, isEnabled: boolean) =>
  useQuery({
    queryKey: queryKeys.progressRuns(days),
    queryFn: () => fetchRuns(days),
    placeholderData: keepPreviousData,
    enabled: isEnabled,
  });

export const useMuscles = (days: number, isEnabled: boolean) =>
  useQuery({
    queryKey: queryKeys.progressMuscles(days),
    queryFn: () => fetchMuscles(days),
    placeholderData: keepPreviousData,
    enabled: isEnabled,
  });

export const usePersonalRecords = (isEnabled: boolean) =>
  useQuery({
    queryKey: queryKeys.progressPrs,
    queryFn: fetchPersonalRecords,
    enabled: isEnabled,
  });

export const useMilestones = () =>
  useQuery({ queryKey: queryKeys.milestones, queryFn: fetchMilestones });

export const useMarkMilestonesSeen = () =>
  useInvalidatingMutation(markMilestonesSeen, [queryKeys.milestones]);
