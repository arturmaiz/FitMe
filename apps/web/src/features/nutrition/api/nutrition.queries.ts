import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';

import type { FoodLogInput, MealSlot, NutritionSettingsInput } from '@hayde/domain';

import { useSession } from '@features/auth';
import { queryKeys } from '@shared/api/queryKeys';

import { enqueueFoodLog, foodLogOutbox, isOfflineError } from './foodLogOutbox';
import {
  copyFoodLogs,
  deleteFoodLogs,
  fetchFoodLogs,
  fetchNutritionSettings,
  fetchWater,
  restoreFoodLog,
  saveFoodLog,
  saveNutritionSettings,
  saveWater,
  updateFoodLog,
} from './nutrition.api';

import type { DayEntry, FoodLog, NutritionSettings } from '../model/nutrition.types';
import type { FoodLogOutboxEntry } from './foodLogOutbox';

export const useNutritionSettings = () =>
  useQuery({ queryKey: queryKeys.nutritionSettings, queryFn: fetchNutritionSettings });

/** Saves settings and shows them at once; a failure puts the previous values back. */
export const useSaveNutritionSettings = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveNutritionSettings,
    onMutate: async (changes: Partial<NutritionSettingsInput>) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.nutritionSettings });
      const previous = queryClient.getQueryData<NutritionSettings | null>(
        queryKeys.nutritionSettings,
      );
      if (previous) {
        queryClient.setQueryData(queryKeys.nutritionSettings, { ...previous, ...changes });
      }
      return { previous };
    },
    onError: (_error, _changes, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.nutritionSettings, context.previous);
      }
    },
    onSuccess: (settings) => {
      queryClient.setQueryData(queryKeys.nutritionSettings, settings);
      queryClient.setQueryData(queryKeys.optIns, { nutrition: settings.is_enabled });
    },
  });
};

const pendingEntry = (entry: FoodLogOutboxEntry): DayEntry => ({
  ...entry.snapshot,
  id: entry.id,
  user_id: entry.userId,
  logged_on: entry.input.logged_on,
  meal_slot: entry.input.meal_slot,
  food_id: entry.input.food_id,
  user_food_id: entry.input.user_food_id,
  grams: entry.input.grams,
  fiber_g: null,
  created_at: new Date(entry.queuedAt).toISOString(),
  updated_at: new Date(entry.queuedAt).toISOString(),
  isPending: true,
});

/** A day's entries: what the server has, plus anything still queued offline for that day. */
export const useDayEntries = (day: string) => {
  const query = useQuery({ queryKey: queryKeys.foodLogs(day), queryFn: () => fetchFoodLogs(day) });
  const queued = useSyncExternalStore(foodLogOutbox.subscribe, foodLogOutbox.get);
  const saved = query.data ?? [];
  const savedIds = new Set(saved.map((log) => log.id));
  const entries: DayEntry[] = [
    ...saved.map((log) => ({ ...log, isPending: false })),
    ...queued
      .filter((entry) => entry.input.logged_on === day && !savedIds.has(entry.id))
      .map(pendingEntry),
  ];
  return { ...query, entries };
};

export interface AddFoodLogVariables {
  input: FoodLogInput;
  /** What the entry shows until the server answers. */
  snapshot: FoodLogOutboxEntry['snapshot'];
}

const setDay = (
  queryClient: ReturnType<typeof useQueryClient>,
  day: string,
  update: (logs: FoodLog[]) => FoodLog[],
) => {
  queryClient.setQueryData<FoodLog[]>(queryKeys.foodLogs(day), (logs) => update(logs ?? []));
};

/** Logs food optimistically. Offline, the entry waits in the outbox and still counts. */
export const useAddFoodLog = () => {
  const queryClient = useQueryClient();
  const { session } = useSession();
  return useMutation({
    mutationFn: async ({ input, snapshot }: AddFoodLogVariables) => {
      try {
        return await saveFoodLog(input);
      } catch (error) {
        if (!session || !isOfflineError(error)) throw error;
        enqueueFoodLog(session.user.id, input, snapshot);
        return null;
      }
    },
    onMutate: async ({ input, snapshot }) => {
      const key = queryKeys.foodLogs(input.logged_on);
      await queryClient.cancelQueries({ queryKey: key });
      const now = new Date().toISOString();
      setDay(queryClient, input.logged_on, (logs) => [
        ...logs.filter((log) => log.id !== input.id),
        {
          ...snapshot,
          ...input,
          user_id: session?.user.id ?? '',
          fiber_g: null,
          created_at: now,
          updated_at: now,
        },
      ]);
    },
    onError: (_error, { input }) => {
      setDay(queryClient, input.logged_on, (logs) => logs.filter((log) => log.id !== input.id));
    },
    onSuccess: (saved, { input }) => {
      setDay(queryClient, input.logged_on, (logs) =>
        saved
          ? logs.map((log) => (log.id === saved.id ? saved : log))
          : logs.filter((log) => log.id !== input.id),
      );
      void queryClient.invalidateQueries({ queryKey: queryKeys.recentFoods });
    },
  });
};

/** Changes an entry's amount or meal; the numbers rescale at once and the server confirms. */
export const useUpdateFoodLog = (day: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      changes,
    }: {
      id: string;
      changes: { grams?: number; meal_slot?: MealSlot };
    }) => updateFoodLog(id, changes),
    onMutate: async ({ id, changes }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.foodLogs(day) });
      const previous = queryClient.getQueryData<FoodLog[]>(queryKeys.foodLogs(day));
      setDay(queryClient, day, (logs) =>
        logs.map((log) => {
          if (log.id !== id) return log;
          const factor = changes.grams === undefined ? 1 : changes.grams / log.grams;
          return {
            ...log,
            ...changes,
            kcal: log.kcal * factor,
            protein_g: log.protein_g * factor,
            carbs_g: log.carbs_g * factor,
            fat_g: log.fat_g * factor,
          };
        }),
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) queryClient.setQueryData(queryKeys.foodLogs(day), context.previous);
    },
    onSuccess: (saved) => {
      setDay(queryClient, day, (logs) => logs.map((log) => (log.id === saved.id ? saved : log)));
    },
  });
};

/** Removes entries at once; `restore` puts one back for an undo. */
export const useDeleteFoodLogs = (day: string) => {
  const queryClient = useQueryClient();
  const remove = useMutation({
    mutationFn: deleteFoodLogs,
    onMutate: async (ids: readonly string[]) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.foodLogs(day) });
      const previous = queryClient.getQueryData<FoodLog[]>(queryKeys.foodLogs(day));
      setDay(queryClient, day, (logs) => logs.filter((log) => !ids.includes(log.id)));
      return { previous };
    },
    onError: (_error, _ids, context) => {
      if (context?.previous) queryClient.setQueryData(queryKeys.foodLogs(day), context.previous);
    },
  });
  const restore = useMutation({
    mutationFn: restoreFoodLog,
    onMutate: (log: FoodLog) => {
      setDay(queryClient, day, (logs) => [...logs, log]);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.foodLogs(day) }),
  });
  return { remove, restore };
};

export const useCopyFoodLogs = (day: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ from, slot }: { from: string; slot: MealSlot | null }) =>
      copyFoodLogs(from, day, slot),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.foodLogs(day) }),
  });
};

export const useWater = (day: string) =>
  useQuery({ queryKey: queryKeys.water(day), queryFn: () => fetchWater(day) });

/** Sets the day's water total; the glass fills before the server answers. */
export const useSetWater = (day: string) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (ml: number) => saveWater(day, ml),
    onMutate: async (ml) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.water(day) });
      const previous = queryClient.getQueryData<number>(queryKeys.water(day));
      queryClient.setQueryData(queryKeys.water(day), ml);
      return { previous };
    },
    onError: (_error, _ml, context) => {
      queryClient.setQueryData(queryKeys.water(day), context?.previous ?? 0);
    },
  });
};
