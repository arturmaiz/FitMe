import { m, type PanInfo, useMotionValue, useTransform } from 'motion/react';

import { Icon } from '@design/icons/Icon';
import { exitDuration, SPRING } from '@design/motion';
import { t } from '@shared/i18n/t';
import { haptic } from '@shared/utils/haptics';

import { formatAmount, formatGrams, formatKcal } from '../../../../utils/formatNutrition';

import type { DayEntry } from '../../../../model/nutrition.types';

interface FoodEntryRowProps {
  entry: DayEntry;
  isNumbersHidden: boolean;
  onEdit: () => void;
  onDelete: () => void;
}

/** How far a row must be dragged left to delete it. */
const DELETE_DISTANCE = 96;

/**
 * One logged food. Tap to change the amount; swipe left to remove it (the toast offers an
 * undo). The red layer underneath fades in with the drag; the row collapses smoothly on removal.
 */
export const FoodEntryRow = ({ entry, isNumbersHidden, onEdit, onDelete }: FoodEntryRowProps) => {
  const x = useMotionValue(0);
  const revealOpacity = useTransform(x, [-DELETE_DISTANCE, -16, 0], [1, 0.4, 0]);
  const iconScale = useTransform(x, [-DELETE_DISTANCE, -32], [1.15, 0.8]);

  const onDragEnd = (_event: unknown, info: PanInfo) => {
    if (info.offset.x < -DELETE_DISTANCE || info.velocity.x < -600) {
      haptic('warning');
      onDelete();
    }
  };

  return (
    <m.li
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -48, transition: { duration: exitDuration('base') } }}
      transition={SPRING.gentle}
      className="relative overflow-hidden rounded-xl"
    >
      <m.div
        aria-hidden
        style={{ opacity: revealOpacity }}
        className="bg-danger text-on-danger absolute inset-0 flex items-center justify-end rounded-xl pr-5"
      >
        <m.span style={{ scale: iconScale }}>
          <Icon name="trash" />
        </m.span>
      </m.div>
      <m.button
        type="button"
        drag="x"
        dragDirectionLock
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={{ left: 0.7, right: 0.05 }}
        dragSnapToOrigin
        style={{ x }}
        onDragEnd={onDragEnd}
        onClick={onEdit}
        whileTap={{ scale: 0.99 }}
        aria-label={t('nutrition.editEntry', { name: entry.food_name })}
        className="bg-surface-0 hover:bg-surface-1 relative flex min-h-14 w-full touch-pan-y items-center gap-3 rounded-xl px-2 text-left transition-colors"
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-medium">{entry.food_name}</span>
          <span className="text-content-muted flex items-center gap-1.5 text-xs tabular">
            {formatAmount(entry.grams, entry.unit)}
            {entry.isPending && (
              <span className="flex items-center gap-1">
                <Icon name="offline" size={12} />
                {t('nutrition.pending')}
              </span>
            )}
          </span>
        </span>
        <span className="text-content-secondary text-sm tabular">
          {isNumbersHidden
            ? t('nutrition.proteinShort', { n: formatGrams(Math.round(entry.protein_g)) })
            : t('nutrition.kcal', { n: formatKcal(entry.kcal) })}
        </span>
      </m.button>
    </m.li>
  );
};
