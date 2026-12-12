import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { MealSlot, RecipeInput, SavedMealInput, UserFoodInput } from '@hayde/domain';

import { queryKeys } from '@shared/api/queryKeys';
import { useInvalidatingMutation } from '@shared/api/useInvalidatingMutation';

import {
  createRecipe,
  createSavedMeal,
  createUserFood,
  deleteSavedMeal,
  fetchFavoriteFoods,
  fetchRecentFoods,
  fetchSavedMeals,
  fetchTrends,
  fetchUserFoods,
  logSavedMeal,
  lookupBarcode,
  searchFoods,
  setFavorite,
} from './nutrition.api';

import type { FoodOption, SavedMeal } from '../model/nutrition.types';

/** Search results; the previous results stay while the next query loads, so the list never blinks. */
export const useFoodSearch = (query: string) =>
  useQuery({
    queryKey: queryKeys.foodSearch(query),
    queryFn: () => searchFoods(query),
    enabled: query.length > 0,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
  });

export const useRecentFoods = () =>
  useQuery({ queryKey: queryKeys.recentFoods, queryFn: fetchRecentFoods });

export const useFavoriteFoods = () =>
  useQuery({ queryKey: queryKeys.favoriteFoods, queryFn: fetchFavoriteFoods });

/** Stars or unstars a food; the star fills at once. */
export const useToggleFavorite = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ food, isFavorite }: { food: FoodOption; isFavorite: boolean }) =>
      setFavorite(food, isFavorite),
    onMutate: async ({ food, isFavorite }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.favoriteFoods });
      const previous = queryClient.getQueryData<FoodOption[]>(queryKeys.favoriteFoods);
      queryClient.setQueryData<FoodOption[]>(queryKeys.favoriteFoods, (foods = []) =>
        isFavorite
          ? [food, ...foods]
          : foods.filter((item) => !(item.id === food.id && item.kind === food.kind)),
      );
      return { previous };
    },
    onError: (_error, _variables, context) => {
      queryClient.setQueryData(queryKeys.favoriteFoods, context?.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.favoriteFoods }),
  });
};

export const useUserFoods = () =>
  useQuery({ queryKey: queryKeys.userFoods, queryFn: fetchUserFoods });

export const useCreateUserFood = () =>
  useInvalidatingMutation((input: UserFoodInput) => createUserFood(input), [queryKeys.userFoods]);

export const useCreateRecipe = () =>
  useInvalidatingMutation((input: RecipeInput) => createRecipe(input), [queryKeys.userFoods]);

export const useSavedMeals = () =>
  useQuery({ queryKey: queryKeys.savedMeals, queryFn: fetchSavedMeals });

export const useCreateSavedMeal = () =>
  useInvalidatingMutation(
    (input: SavedMealInput) => createSavedMeal(input),
    [queryKeys.savedMeals],
  );

export const useDeleteSavedMeal = () =>
  useInvalidatingMutation((id: string) => deleteSavedMeal(id), [queryKeys.savedMeals]);

export const useLogSavedMeal = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ meal, day, slot }: { meal: SavedMeal; day: string; slot: MealSlot }) =>
      logSavedMeal(meal, day, slot),
    onSuccess: (_ids, { day }) =>
      queryClient.invalidateQueries({ queryKey: queryKeys.foodLogs(day) }),
  });
};

/** The weekly view's days (premium); `isEnabled` keeps Free users from asking. */
export const useNutritionTrends = (days: number, isEnabled: boolean) =>
  useQuery({
    queryKey: queryKeys.nutritionTrends(days),
    queryFn: () => fetchTrends(days),
    enabled: isEnabled,
    placeholderData: keepPreviousData,
  });

export const useBarcodeLookup = () => useMutation({ mutationFn: lookupBarcode });
