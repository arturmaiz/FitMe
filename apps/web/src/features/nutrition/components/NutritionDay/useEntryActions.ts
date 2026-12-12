import { type MealSlot } from '@hayde/domain';

import { toast } from '@design/feedback/Toast';
import { errorMessage } from '@shared/api/apiError';
import { t, tOption } from '@shared/i18n/t';
import { haptic } from '@shared/utils/haptics';

import { dropQueuedFoodLog } from '../../api/foodLogOutbox';
import { useCopyFoodLogs, useDeleteFoodLogs, useUpdateFoodLog } from '../../api/nutrition.queries';
import { addDays } from '../../utils/nutritionDates';

import type { DayEntry } from '../../model/nutrition.types';

const onError = (error: unknown) => {
  toast.error(errorMessage(error));
};

/** Editing, removing (with undo) and copying entries on one day. */
export const useEntryActions = (day: string) => {
  const update = useUpdateFoodLog(day);
  const { remove, restore } = useDeleteFoodLogs(day);
  const copy = useCopyFoodLogs(day);

  const deleteEntry = (entry: DayEntry) => {
    if (entry.isPending) {
      dropQueuedFoodLog(entry.id);
      return;
    }
    const { isPending: _isPending, ...log } = entry;
    remove.mutate([entry.id], { onError });
    toast.undo({
      message: t('nutrition.removed', { name: entry.food_name }),
      undoLabel: t('common.undo'),
      onUndo: () => {
        haptic('tap');
        restore.mutate(log, { onError });
      },
    });
  };

  const saveEntry = (entry: DayEntry, changes: { grams: number; meal_slot: MealSlot }) => {
    update.mutate({ id: entry.id, changes }, { onError });
  };

  const copyYesterday = (slot: MealSlot | null) => {
    copy.mutate(
      { from: addDays(day, -1), slot },
      {
        onSuccess: (ids) => {
          haptic('success');
          toast.undo({
            message: slot
              ? t('nutrition.copiedMeal', { meal: tOption('meal_slot', slot), n: ids.length })
              : t('nutrition.copiedDay', { n: ids.length }),
            undoLabel: t('common.undo'),
            onUndo: () => {
              remove.mutate(ids, { onError });
            },
          });
        },
        onError,
      },
    );
  };

  return {
    deleteEntry,
    saveEntry,
    copyYesterday,
    copyingSlot: copy.isPending ? (copy.variables.slot ?? 'all') : null,
  };
};
