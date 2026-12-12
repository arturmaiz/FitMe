import { m } from 'motion/react';

import { Icon } from '@design/icons/Icon';
import { SPRING } from '@design/motion';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';
import { haptic } from '@shared/utils/haptics';

import { formatAmount, formatKcal } from '../../../../../../utils/formatNutrition';

import type { FoodOption } from '../../../../../../model/nutrition.types';

interface FoodResultRowProps {
  food: FoodOption;
  isFavorite: boolean;
  isNumbersHidden: boolean;
  onSelect: () => void;
  onToggleFavorite: (isFavorite: boolean) => void;
}

/** A food to pick: name, brand and energy per 100 g, with a star that springs when tapped. */
export const FoodResultRow = ({
  food,
  isFavorite,
  isNumbersHidden,
  onSelect,
  onToggleFavorite,
}: FoodResultRowProps) => (
  <li className="flex items-center gap-1">
    <button
      type="button"
      onClick={onSelect}
      className="hover:bg-surface-2 flex min-h-14 min-w-0 flex-1 flex-col justify-center rounded-xl px-3 text-left transition-colors"
    >
      <span className="truncate text-sm font-medium">{food.name}</span>
      <span className="text-content-muted truncate text-xs">
        {[
          food.brand,
          food.is_recipe ? t('nutrition.recipe') : null,
          food.last_grams === undefined ? null : formatAmount(food.last_grams, food.unit),
          isNumbersHidden
            ? t('nutrition.proteinPer100', { n: Math.round(food.protein_g) })
            : t('nutrition.kcalPer100', { n: formatKcal(food.kcal), unit: food.unit }),
        ]
          .filter(Boolean)
          .join(', ')}
      </span>
    </button>
    <m.button
      type="button"
      aria-pressed={isFavorite}
      aria-label={t(isFavorite ? 'nutrition.unfavorite' : 'nutrition.favorite', {
        name: food.name,
      })}
      whileTap={{ scale: 0.8 }}
      animate={{ scale: isFavorite ? [1, 1.3, 1] : 1, rotate: isFavorite ? [0, -12, 0] : 0 }}
      transition={SPRING.bouncy}
      onClick={() => {
        haptic('tap');
        onToggleFavorite(!isFavorite);
      }}
      className={cn(
        'flex size-11 shrink-0 items-center justify-center rounded-xl transition-colors',
        isFavorite ? 'text-warning' : 'text-content-muted hover:text-content-primary',
      )}
    >
      <Icon name="star" size={20} className={cn(isFavorite && 'fill-current')} />
    </m.button>
  </li>
);
