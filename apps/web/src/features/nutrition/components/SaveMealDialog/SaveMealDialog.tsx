import { useState } from 'react';

import { type MealItem, type MealSlot } from '@hayde/domain';

import { toast } from '@design/feedback/Toast';
import { Button } from '@design/primitives/Button';
import { Dialog } from '@design/primitives/Dialog';
import { TextField } from '@design/primitives/TextField';
import { errorMessage } from '@shared/api/apiError';
import { t, tOption } from '@shared/i18n/t';
import { haptic } from '@shared/utils/haptics';

import { useCreateSavedMeal } from '../../api/foods.queries';

import type { DayEntry } from '../../model/nutrition.types';

interface SaveMealDialogProps {
  slot: MealSlot | null;
  entries: DayEntry[];
  onClose: () => void;
}

/** Saves a meal's foods and amounts under a name, for one-tap logging later. */
export const SaveMealDialog = ({ slot, entries, onClose }: SaveMealDialogProps) => {
  const create = useCreateSavedMeal();
  const [name, setName] = useState('');
  const items: MealItem[] = entries.flatMap((entry) =>
    entry.food_id || entry.user_food_id
      ? [{ food_id: entry.food_id, user_food_id: entry.user_food_id, grams: entry.grams }]
      : [],
  );

  const submit = () => {
    const trimmed = name.trim();
    if (trimmed === '' || items.length === 0) return;
    create.mutate(
      { name: trimmed.slice(0, 80), items },
      {
        onSuccess: () => {
          haptic('success');
          toast.success(t('nutrition.mealSaved', { name: trimmed }));
          setName('');
          onClose();
        },
        onError: (error) => {
          toast.error(errorMessage(error));
        },
      },
    );
  };

  return (
    <Dialog
      isOpen={slot !== null}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
      title={t('nutrition.saveMealTitle')}
      description={t('nutrition.saveMealDescription', {
        n: items.length,
        meal: slot ? tOption('meal_slot', slot) : '',
      })}
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className="flex flex-col gap-4"
      >
        <TextField
          id="saved-meal-name"
          label={t('nutrition.field.mealName')}
          value={name}
          maxLength={80}
          autoComplete="off"
          placeholder={t('nutrition.mealNamePlaceholder')}
          onChange={(event) => {
            setName(event.target.value);
          }}
        />
        <Button type="submit" isLoading={create.isPending} disabled={name.trim() === ''}>
          {t('nutrition.saveMeal')}
        </Button>
      </form>
    </Dialog>
  );
};
