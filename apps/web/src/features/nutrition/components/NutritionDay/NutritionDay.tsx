import { useState } from 'react';

import {
  MEAL_SLOTS,
  mealSlotForHour,
  sumMacros,
  type MealSlot,
  type NutritionTargets,
} from '@hayde/domain';

import { ErrorState } from '@design/feedback/ErrorState';
import { Icon } from '@design/icons/Icon';
import { Button } from '@design/primitives/Button';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';

import { useDayEntries, useSetWater, useWater } from '../../api/nutrition.queries';
import { addDays } from '../../utils/nutritionDates';
import { AddFoodSheet } from '../AddFoodSheet';
import { DaySummary } from '../DaySummary';
import { EditEntrySheet } from '../EditEntrySheet';
import { MealSection } from '../MealSection';
import { SaveMealDialog } from '../SaveMealDialog';
import { WaterCounter } from '../WaterCounter';
import { useEntryActions } from './useEntryActions';

import type { DayEntry } from '../../model/nutrition.types';

interface NutritionDayProps {
  day: string;
  targets: NutritionTargets | null;
  waterGoalMl: number;
  isNumbersHidden: boolean;
  isPremium: boolean;
  isTrainingBoost: boolean;
}

const bySlot = (entries: DayEntry[], slot: MealSlot) =>
  entries.filter((entry) => entry.meal_slot === slot);

/** One day of the logbook: the summary, water, and each meal with its foods. */
export const NutritionDay = ({
  day,
  targets,
  waterGoalMl,
  isNumbersHidden,
  isPremium,
  isTrainingBoost,
}: NutritionDayProps) => {
  const today = useDayEntries(day);
  const yesterday = useDayEntries(addDays(day, -1));
  const water = useWater(day);
  const setWater = useSetWater(day);
  const actions = useEntryActions(day);
  const [addSlot, setAddSlot] = useState<MealSlot>(() => mealSlotForHour(new Date().getHours()));
  const [isAdding, setIsAdding] = useState(false);
  const [editing, setEditing] = useState<DayEntry | null>(null);
  const [savingSlot, setSavingSlot] = useState<MealSlot | null>(null);

  if (today.error) {
    return (
      <ErrorState
        title={t('common.loadFailed')}
        description={errorMessage(today.error)}
        action={
          <Button variant="secondary" size="sm" onClick={() => void today.refetch()}>
            {t('common.tryAgain')}
          </Button>
        }
      />
    );
  }

  const entries = today.entries;
  const eaten = sumMacros(entries);
  const mealsLogged = MEAL_SLOTS.filter((slot) => bySlot(entries, slot).length > 0).length;
  const isEmpty = today.isSuccess && entries.length === 0;
  const yesterdayCount = yesterday.entries.length;

  return (
    <div className="flex flex-col gap-8">
      <DaySummary
        eaten={eaten}
        targets={targets}
        isNumbersHidden={isNumbersHidden}
        mealsLogged={mealsLogged}
        isTrainingBoost={isTrainingBoost}
      />

      {isEmpty && yesterdayCount > 0 && (
        <div className="border-border flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed p-4">
          <p className="text-content-secondary text-sm">{t('nutrition.emptyDay')}</p>
          <Button
            variant="secondary"
            size="sm"
            isLoading={actions.copyingSlot === 'all'}
            onClick={() => {
              actions.copyYesterday(null);
            }}
          >
            <Icon name="copy" size={16} />
            {t('nutrition.copyYesterday', { n: yesterdayCount })}
          </Button>
        </div>
      )}

      <div className="flex flex-col gap-2">
        {MEAL_SLOTS.map((slot) => (
          <MealSection
            key={slot}
            slot={slot}
            entries={bySlot(entries, slot)}
            isNumbersHidden={isNumbersHidden}
            yesterdayCount={bySlot(yesterday.entries, slot).length}
            isCopying={actions.copyingSlot === slot}
            canSaveMeal={isPremium}
            onAdd={() => {
              setAddSlot(slot);
              setIsAdding(true);
            }}
            onEdit={setEditing}
            onDelete={actions.deleteEntry}
            onCopyYesterday={() => {
              actions.copyYesterday(slot);
            }}
            onSaveMeal={() => {
              setSavingSlot(slot);
            }}
          />
        ))}
      </div>

      <WaterCounter
        ml={water.data ?? 0}
        goalMl={waterGoalMl}
        onChange={(ml) => {
          setWater.mutate(ml);
        }}
      />

      <AddFoodSheet
        isOpen={isAdding}
        onOpenChange={setIsAdding}
        day={day}
        slot={addSlot}
        onSlotChange={setAddSlot}
        isPremium={isPremium}
        isNumbersHidden={isNumbersHidden}
      />
      <EditEntrySheet
        entry={editing}
        isNumbersHidden={isNumbersHidden}
        onClose={() => {
          setEditing(null);
        }}
        onSave={actions.saveEntry}
        onDelete={actions.deleteEntry}
      />
      <SaveMealDialog
        slot={savingSlot}
        entries={savingSlot ? bySlot(entries, savingSlot) : []}
        onClose={() => {
          setSavingSlot(null);
        }}
      />
    </div>
  );
};
