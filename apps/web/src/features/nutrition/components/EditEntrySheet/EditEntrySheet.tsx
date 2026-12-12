import { useState } from 'react';

import { MEAL_SLOTS, type MealSlot } from '@hayde/domain';

import { Icon } from '@design/icons/Icon';
import { Button } from '@design/primitives/Button';
import { Chip } from '@design/primitives/Chip';
import { Sheet } from '@design/primitives/Sheet';
import { t, tOption } from '@shared/i18n/t';
import { haptic } from '@shared/utils/haptics';

import { GramPad } from '../GramPad';

import type { DayEntry, FoodOption } from '../../model/nutrition.types';

interface EditEntrySheetProps {
  entry: DayEntry | null;
  isNumbersHidden: boolean;
  onClose: () => void;
  onSave: (entry: DayEntry, changes: { grams: number; meal_slot: MealSlot }) => void;
  onDelete: (entry: DayEntry) => void;
}

/** The entry's per-100 g values, recovered from its snapshot, so the pad can preview changes. */
const asOption = (entry: DayEntry): FoodOption => {
  const factor = 100 / entry.grams;
  return {
    kind: entry.user_food_id ? 'user_food' : 'food',
    id: entry.food_id ?? entry.user_food_id ?? entry.id,
    name: entry.food_name,
    brand: null,
    unit: entry.unit === 'ml' ? 'ml' : 'g',
    kcal: entry.kcal * factor,
    protein_g: entry.protein_g * factor,
    carbs_g: entry.carbs_g * factor,
    fat_g: entry.fat_g * factor,
    serving_g: null,
    is_recipe: false,
    last_grams: entry.grams,
  };
};

/** Change a logged food's amount or meal, or remove it. */
export const EditEntrySheet = ({
  entry,
  isNumbersHidden,
  onClose,
  onSave,
  onDelete,
}: EditEntrySheetProps) => {
  const [slot, setSlot] = useState<MealSlot | null>(null);
  const [isSaved, setIsSaved] = useState(false);
  const currentSlot = slot ?? (entry?.meal_slot as MealSlot | undefined) ?? 'snacks';

  const close = () => {
    onClose();
    window.setTimeout(() => {
      setSlot(null);
      setIsSaved(false);
    }, 300);
  };

  return (
    <Sheet
      isOpen={entry !== null}
      onOpenChange={(isOpen) => {
        if (!isOpen) close();
      }}
      title={entry?.food_name ?? ''}
    >
      {entry && (
        <div className="flex flex-col gap-4">
          <div
            role="group"
            aria-label={t('nutrition.meal')}
            className="flex gap-2 overflow-x-auto pb-1"
          >
            {MEAL_SLOTS.map((option) => (
              <Chip
                key={option}
                isSelected={option === currentSlot}
                onToggle={() => {
                  setSlot(option);
                }}
                className="shrink-0"
              >
                {tOption('meal_slot', option)}
              </Chip>
            ))}
          </div>
          <GramPad
            key={entry.id}
            food={asOption(entry)}
            initialGrams={entry.grams}
            isNumbersHidden={isNumbersHidden}
            isSaving={false}
            isSuccess={isSaved}
            confirmLabel={(amount) => t('nutrition.saveAmount', { amount })}
            onConfirm={(grams) => {
              haptic('success');
              setIsSaved(true);
              onSave(entry, { grams, meal_slot: currentSlot });
              window.setTimeout(close, 380);
            }}
          />
          <Button
            variant="ghost"
            className="text-danger"
            onClick={() => {
              onDelete(entry);
              close();
            }}
          >
            <Icon name="trash" size={18} />
            {t('nutrition.removeEntry')}
          </Button>
        </div>
      )}
    </Sheet>
  );
};
