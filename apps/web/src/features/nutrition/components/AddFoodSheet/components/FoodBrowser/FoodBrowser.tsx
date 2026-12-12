import { useState } from 'react';

import { EmptyState } from '@design/feedback/EmptyState';
import { Skeleton } from '@design/feedback/Skeleton';
import { Icon } from '@design/icons/Icon';
import { Button } from '@design/primitives/Button';
import { CONTROL_CLASSES } from '@design/primitives/controlStyles';
import { Tabs } from '@design/primitives/Tabs';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

import {
  useFavoriteFoods,
  useFoodSearch,
  useRecentFoods,
  useSavedMeals,
  useToggleFavorite,
  useUserFoods,
} from '../../../../api/foods.queries';
import { useDebouncedValue } from '../../../../hooks/useDebouncedValue';
import { FoodResultRow } from './components/FoodResultRow';
import { SavedMealList } from './components/SavedMealList';

import type { FoodOption, SavedMeal } from '../../../../model/nutrition.types';

type BrowseTab = 'recent' | 'favorites' | 'mine' | 'meals';

interface FoodBrowserProps {
  /** `pick` chooses an ingredient for a recipe: no saved meals. */
  mode: 'log' | 'pick';
  isPremium: boolean;
  isNumbersHidden: boolean;
  loggingMealId: string | null;
  onSelect: (food: FoodOption) => void;
  onScan: () => void;
  onCreateFood: (name: string) => void;
  onCreateRecipe: () => void;
  onLogMeal: (meal: SavedMeal) => void;
  onDeleteMeal: (meal: SavedMeal) => void;
}

const keyOf = (food: FoodOption) => `${food.kind}:${food.id}`;

/** Search, recents, favourites, the trainee's own foods and saved meals, in one place. */
export const FoodBrowser = ({
  mode,
  isPremium,
  isNumbersHidden,
  loggingMealId,
  onSelect,
  onScan,
  onCreateFood,
  onCreateRecipe,
  onLogMeal,
  onDeleteMeal,
}: FoodBrowserProps) => {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<BrowseTab>('recent');
  const search = useFoodSearch(useDebouncedValue(query.trim(), 180));
  const recent = useRecentFoods();
  const favorites = useFavoriteFoods();
  const mine = useUserFoods();
  const meals = useSavedMeals();
  const toggleFavorite = useToggleFavorite();
  const favoriteKeys = new Set((favorites.data ?? []).map(keyOf));

  const isSearching = query.trim() !== '';
  const list: FoodOption[] | undefined = isSearching
    ? search.data
    : { recent: recent.data, favorites: favorites.data, mine: mine.data, meals: [] }[tab];

  const renderList = () => {
    if (!isSearching && tab === 'meals') {
      return (
        <SavedMealList
          meals={meals.data}
          loggingId={loggingMealId}
          onLog={onLogMeal}
          onDelete={onDeleteMeal}
        />
      );
    }
    if (list === undefined) {
      return (
        <div className="flex flex-col gap-2" aria-busy>
          {[0, 1, 2, 3].map((index) => (
            <Skeleton key={index} className="h-14 w-full rounded-xl" />
          ))}
        </div>
      );
    }
    if (list.length === 0) {
      return (
        <EmptyState
          title={
            isSearching
              ? t('nutrition.noResults', { query: query.trim() })
              : t(`nutrition.empty.${tab}`)
          }
          {...(isSearching ? { description: t('nutrition.noResultsHint') } : {})}
          {...(isSearching
            ? {
                action: (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      onCreateFood(query.trim());
                    }}
                  >
                    <Icon name="plus" size={16} />
                    {t('nutrition.createFood')}
                  </Button>
                ),
              }
            : {})}
        />
      );
    }
    return (
      <ul className={cn('flex flex-col', search.isPlaceholderData && isSearching && 'opacity-60')}>
        {list.map((food) => (
          <FoodResultRow
            key={keyOf(food)}
            food={food}
            isFavorite={favoriteKeys.has(keyOf(food))}
            isNumbersHidden={isNumbersHidden}
            onSelect={() => {
              onSelect(food);
            }}
            onToggleFavorite={(isFavorite) => {
              toggleFavorite.mutate({ food, isFavorite });
            }}
          />
        ))}
      </ul>
    );
  };

  const tabs = [
    { value: 'recent' as const, label: t('nutrition.tab.recent') },
    { value: 'favorites' as const, label: t('nutrition.tab.favorites') },
    { value: 'mine' as const, label: t('nutrition.tab.mine') },
    ...(mode === 'log' && isPremium
      ? [{ value: 'meals' as const, label: t('nutrition.tab.meals') }]
      : []),
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <label className="relative flex-1">
          <span className="sr-only">{t('nutrition.search')}</span>
          <Icon
            name="search"
            size={18}
            className="text-content-muted pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
            }}
            placeholder={t('nutrition.searchPlaceholder')}
            autoComplete="off"
            enterKeyHint="search"
            maxLength={80}
            className={cn(CONTROL_CLASSES, 'min-h-12 pl-10 text-base')}
          />
        </label>
        <Button
          variant="secondary"
          className="size-12 shrink-0 px-0"
          onClick={onScan}
          aria-label={isPremium ? t('nutrition.scan') : t('nutrition.scanLocked')}
        >
          <Icon name={isPremium ? 'barcode' : 'lock'} />
        </Button>
      </div>

      {!isSearching && (
        <Tabs label={t('nutrition.browse')} items={tabs} value={tab} onValueChange={setTab} />
      )}

      {!isSearching && tab === 'mine' && (
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              onCreateFood('');
            }}
          >
            <Icon name="plus" size={16} />
            {t('nutrition.createFood')}
          </Button>
          {mode === 'log' && (
            <Button variant="secondary" size="sm" onClick={onCreateRecipe} disabled={!isPremium}>
              <Icon name={isPremium ? 'plus' : 'lock'} size={16} />
              {t('nutrition.createRecipe')}
            </Button>
          )}
        </div>
      )}

      <div className="min-h-64">{renderList()}</div>
    </div>
  );
};
