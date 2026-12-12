import { AnimatePresence, m } from 'motion/react';

import { sumMacros, type MealSlot } from '@hayde/domain';

import { Icon } from '@design/icons/Icon';
import { SPRING } from '@design/motion';
import { Button } from '@design/primitives/Button';
import { t, tOption } from '@shared/i18n/t';

import { formatGrams, formatKcal } from '../../utils/formatNutrition';
import { FoodEntryRow } from './components/FoodEntryRow';

import type { DayEntry } from '../../model/nutrition.types';

interface MealSectionProps {
  slot: MealSlot;
  entries: DayEntry[];
  isNumbersHidden: boolean;
  /** Entries in this meal yesterday; offers a one-tap copy when this meal is empty. */
  yesterdayCount: number;
  isCopying: boolean;
  /** Premium: the meal can be saved for one-tap logging later. */
  canSaveMeal: boolean;
  onAdd: () => void;
  onEdit: (entry: DayEntry) => void;
  onDelete: (entry: DayEntry) => void;
  onCopyYesterday: () => void;
  onSaveMeal: () => void;
}

/** A meal as a ruled section of the day's logbook: its foods, its total and a quick add. */
export const MealSection = ({
  slot,
  entries,
  isNumbersHidden,
  yesterdayCount,
  isCopying,
  canSaveMeal,
  onAdd,
  onEdit,
  onDelete,
  onCopyYesterday,
  onSaveMeal,
}: MealSectionProps) => {
  const total = sumMacros(entries);
  const titleId = `meal-${slot}`;

  return (
    <section aria-labelledby={titleId} className="border-border border-b pb-3">
      <header className="flex min-h-12 items-center gap-2">
        <h2 id={titleId} className="flex-1 text-lg">
          {tOption('meal_slot', slot)}
        </h2>
        {entries.length > 0 && (
          <m.span
            key={Math.round(total.kcal)}
            initial={{ opacity: 0.4, y: -3 }}
            animate={{ opacity: 1, y: 0 }}
            transition={SPRING.snappy}
            className="text-content-secondary text-sm tabular"
          >
            {isNumbersHidden
              ? t('nutrition.proteinShort', { n: formatGrams(Math.round(total.protein_g)) })
              : t('nutrition.kcal', { n: formatKcal(total.kcal) })}
          </m.span>
        )}
        {entries.length > 0 && canSaveMeal && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onSaveMeal}
            aria-label={t('nutrition.saveMealFor', { meal: tOption('meal_slot', slot) })}
            className="size-11 px-0"
          >
            <Icon name="bookmark" size={18} />
          </Button>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={onAdd}
          aria-label={t('nutrition.addTo', { meal: tOption('meal_slot', slot) })}
          className="text-accent size-11 px-0"
        >
          <Icon name="plus" />
        </Button>
      </header>

      <ul className="-mx-2 flex flex-col gap-0.5">
        <AnimatePresence initial={false}>
          {entries.map((entry) => (
            <FoodEntryRow
              key={entry.id}
              entry={entry}
              isNumbersHidden={isNumbersHidden}
              onEdit={() => {
                onEdit(entry);
              }}
              onDelete={() => {
                onDelete(entry);
              }}
            />
          ))}
        </AnimatePresence>
      </ul>

      {entries.length === 0 && (
        <div className="flex flex-wrap items-center gap-2 py-1">
          <button
            type="button"
            onClick={onAdd}
            className="text-content-muted hover:text-content-primary min-h-11 flex-1 rounded-xl px-2 text-left text-sm transition-colors"
          >
            {t('nutrition.emptyMeal')}
          </button>
          {yesterdayCount > 0 && (
            <Button variant="secondary" size="sm" isLoading={isCopying} onClick={onCopyYesterday}>
              <Icon name="copy" size={16} />
              {t('nutrition.sameAsYesterday', { n: yesterdayCount })}
            </Button>
          )}
        </div>
      )}
    </section>
  );
};
