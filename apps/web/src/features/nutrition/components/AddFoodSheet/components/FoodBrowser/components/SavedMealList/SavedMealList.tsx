import { EmptyState } from '@design/feedback/EmptyState';
import { Icon } from '@design/icons/Icon';
import { Button } from '@design/primitives/Button';
import { t } from '@shared/i18n/t';

import type { SavedMeal } from '../../../../../../model/nutrition.types';

interface SavedMealListProps {
  meals: SavedMeal[] | undefined;
  loggingId: string | null;
  onLog: (meal: SavedMeal) => void;
  onDelete: (meal: SavedMeal) => void;
}

/** Saved meals, each logged whole with one tap. */
export const SavedMealList = ({ meals, loggingId, onLog, onDelete }: SavedMealListProps) => {
  if (meals?.length === 0) {
    return (
      <EmptyState
        illustration="generic"
        title={t('nutrition.mealsEmpty')}
        description={t('nutrition.mealsEmptyHint')}
      />
    );
  }
  return (
    <ul className="flex flex-col gap-1">
      {meals?.map((meal) => (
        <li key={meal.id} className="flex items-center gap-1">
          <Button
            variant="ghost"
            isLoading={loggingId === meal.id}
            onClick={() => {
              onLog(meal);
            }}
            className="min-h-14 flex-1 justify-start text-left"
          >
            <span className="flex min-w-0 flex-col">
              <span className="text-content-primary truncate">{meal.name}</span>
              <span className="text-content-muted text-xs font-normal">
                {t('nutrition.mealItems', { n: meal.items.length })}
              </span>
            </span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="size-11 px-0"
            aria-label={t('nutrition.deleteMeal', { name: meal.name })}
            onClick={() => {
              onDelete(meal);
            }}
          >
            <Icon name="trash" size={18} />
          </Button>
        </li>
      ))}
    </ul>
  );
};
