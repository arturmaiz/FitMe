import { useState } from 'react';

import type { MealSlot } from '@hayde/domain';

import { toast } from '@design/feedback/Toast';
import { useConfirmDialog } from '@design/primitives/ConfirmDialog';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';
import { haptic } from '@shared/utils/haptics';

import { useDeleteSavedMeal, useLogSavedMeal } from '../../api/foods.queries';
import { useAddFoodLog, useDeleteFoodLogs } from '../../api/nutrition.queries';
import { snapshotOf } from './addFoodSheet.utils';

import type { FoodOption, SavedMeal } from '../../model/nutrition.types';

interface Options {
  day: string;
  slot: MealSlot;
  onLogged: () => void;
}

/** How long the button's check shows before the sheet closes. */
const SUCCESS_HOLD_MS = 420;

/** What the add-food sheet does with a picked food or meal. */
export const useAddFoodActions = ({ day, slot, onLogged }: Options) => {
  const addLog = useAddFoodLog();
  const logSaved = useLogSavedMeal();
  const deleteSaved = useDeleteSavedMeal();
  const { remove } = useDeleteFoodLogs(day);
  const { confirm, dialog } = useConfirmDialog();
  const [hasLogged, setHasLogged] = useState(false);

  const finish = () => {
    haptic('success');
    setHasLogged(true);
    window.setTimeout(() => {
      setHasLogged(false);
      onLogged();
    }, SUCCESS_HOLD_MS);
  };

  const logFood = (food: FoodOption, grams: number) => {
    addLog.mutate(
      {
        input: {
          id: crypto.randomUUID(),
          logged_on: day,
          meal_slot: slot,
          food_id: food.kind === 'food' ? food.id : null,
          user_food_id: food.kind === 'user_food' ? food.id : null,
          grams,
        },
        snapshot: snapshotOf(food, grams),
      },
      {
        onError: (error) => {
          toast.error(errorMessage(error));
        },
      },
    );
    finish();
  };

  const logMeal = (meal: SavedMeal) => {
    logSaved.mutate(
      { meal, day, slot },
      {
        onSuccess: (ids) => {
          finish();
          toast.undo({
            message: t('nutrition.mealLogged', { name: meal.name }),
            undoLabel: t('common.undo'),
            onUndo: () => {
              remove.mutate(ids);
            },
          });
        },
        onError: (error) => {
          toast.error(errorMessage(error));
        },
      },
    );
  };

  const deleteMeal = async (meal: SavedMeal) => {
    const isConfirmed = await confirm({
      title: t('nutrition.deleteMealTitle', { name: meal.name }),
      description: t('nutrition.deleteMealDescription'),
      confirmLabel: t('common.delete'),
      cancelLabel: t('common.cancel'),
      tone: 'danger',
    });
    if (isConfirmed) deleteSaved.mutate(meal.id);
  };

  const explainPremium = () => {
    toast.info(t('nutrition.scanPremium'));
  };

  return {
    logFood,
    logMeal,
    deleteMeal: (meal: SavedMeal) => {
      void deleteMeal(meal);
    },
    explainPremium,
    hasLogged,
    loggingMealId: logSaved.isPending ? logSaved.variables.meal.id : null,
    dialog,
  };
};
