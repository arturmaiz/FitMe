import { AnimatePresence, m } from 'motion/react';
import { useState } from 'react';

import { MEAL_SLOTS, type MealSlot } from '@hayde/domain';

import { Icon } from '@design/icons/Icon';
import { slide } from '@design/motion';
import { Chip } from '@design/primitives/Chip';
import { Sheet } from '@design/primitives/Sheet';
import { t, tOption } from '@shared/i18n/t';
import { haptic } from '@shared/utils/haptics';

import { GramPad } from '../GramPad';
import { parentView, ROOT_VIEW, type SheetView } from './addFoodSheet.utils';
import { BarcodeScanner } from './components/BarcodeScanner';
import { CustomFoodForm } from './components/CustomFoodForm';
import { FoodBrowser } from './components/FoodBrowser';
import { EMPTY_RECIPE, RecipeBuilder, type RecipeDraft } from './components/RecipeBuilder';
import { useAddFoodActions } from './useAddFoodActions';

import type { FoodOption } from '../../model/nutrition.types';

interface AddFoodSheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  day: string;
  slot: MealSlot;
  onSlotChange: (slot: MealSlot) => void;
  isPremium: boolean;
  isNumbersHidden: boolean;
}

const TITLES = {
  browse: 'nutrition.sheet.browse',
  amount: 'nutrition.sheet.amount',
  custom: 'nutrition.sheet.custom',
  scan: 'nutrition.sheet.scan',
  recipe: 'nutrition.sheet.recipe',
} as const;

/**
 * Adding food: find it (search, recents, favourites, own foods, saved meals or a barcode), then
 * set the amount on the gram pad. Views slide forward and back inside one sheet; logging is
 * optimistic, so the button morphs to a check and the sheet closes while the ring fills.
 */
export const AddFoodSheet = ({
  isOpen,
  onOpenChange,
  day,
  slot,
  onSlotChange,
  isPremium,
  isNumbersHidden,
}: AddFoodSheetProps) => {
  const [view, setView] = useState<SheetView>(ROOT_VIEW);
  const [direction, setDirection] = useState(1);
  const [recipe, setRecipe] = useState<RecipeDraft>(EMPTY_RECIPE);
  const close = () => {
    onOpenChange(false);
    window.setTimeout(() => {
      setView(ROOT_VIEW);
      setRecipe(EMPTY_RECIPE);
    }, 300);
  };
  const actions = useAddFoodActions({ day, slot, onLogged: close });

  const go = (next: SheetView, isForward = true) => {
    setDirection(isForward ? 1 : -1);
    setView(next);
  };
  const purpose = view.name === 'recipe' ? 'log' : view.purpose;
  const pick = (food: FoodOption) => {
    go({ name: 'amount', purpose, food });
  };
  const onAmount = (food: FoodOption, grams: number) => {
    if (purpose === 'ingredient') {
      haptic('tap');
      setRecipe((draft) => ({ ...draft, items: [...draft.items, { food, grams }] }));
      go({ name: 'recipe' }, false);
      return;
    }
    actions.logFood(food, grams);
  };

  const content = () => {
    switch (view.name) {
      case 'browse':
        return (
          <FoodBrowser
            mode={view.purpose === 'log' ? 'log' : 'pick'}
            isPremium={isPremium}
            isNumbersHidden={isNumbersHidden}
            loggingMealId={actions.loggingMealId}
            onSelect={pick}
            onScan={() => {
              if (isPremium) go({ name: 'scan', purpose });
              else actions.explainPremium();
            }}
            onCreateFood={(initialName) => {
              go({ name: 'custom', purpose, initialName });
            }}
            onCreateRecipe={() => {
              go({ name: 'recipe' });
            }}
            onLogMeal={actions.logMeal}
            onDeleteMeal={actions.deleteMeal}
          />
        );
      case 'amount':
        return (
          <GramPad
            food={view.food}
            initialGrams={view.food.last_grams ?? view.food.serving_g}
            isNumbersHidden={isNumbersHidden}
            isSaving={false}
            isSuccess={actions.hasLogged}
            confirmLabel={(amount) =>
              view.purpose === 'ingredient'
                ? t('nutrition.addIngredientAmount', { amount })
                : t('nutrition.addAmountTo', { amount, meal: tOption('meal_slot', slot) })
            }
            onConfirm={(grams) => {
              onAmount(view.food, grams);
            }}
          />
        );
      case 'custom':
        return <CustomFoodForm initialName={view.initialName} onCreated={pick} />;
      case 'scan':
        return (
          <BarcodeScanner
            onFound={pick}
            onNotFound={() => {
              go({ name: 'custom', purpose, initialName: '' });
            }}
          />
        );
      case 'recipe':
        return (
          <RecipeBuilder
            draft={recipe}
            onChange={setRecipe}
            onAddIngredient={() => {
              go({ name: 'browse', purpose: 'ingredient' });
            }}
            onCreated={(food) => {
              setRecipe(EMPTY_RECIPE);
              go({ name: 'amount', purpose: 'log', food });
            }}
          />
        );
    }
  };

  const isRoot = view.name === 'browse' && view.purpose === 'log';
  const title =
    view.name === 'amount'
      ? view.food.name
      : t(TITLES[view.name], { meal: tOption('meal_slot', slot) });

  return (
    <Sheet
      isOpen={isOpen}
      onOpenChange={(next) => {
        if (next) onOpenChange(true);
        else close();
      }}
      title={title}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          {!isRoot && (
            <button
              type="button"
              onClick={() => {
                go(parentView(view), false);
              }}
              className="text-content-secondary hover:bg-surface-2 -ml-2 flex min-h-11 items-center gap-1 rounded-xl pr-3 pl-2 text-sm font-medium transition-colors"
            >
              <Icon name="chevronLeft" size={18} />
              {t('common.back')}
            </button>
          )}
          {purpose === 'log' && view.name !== 'recipe' && (
            <div
              role="group"
              aria-label={t('nutrition.meal')}
              className="-mr-5 flex flex-1 gap-2 overflow-x-auto pr-5 pb-1"
            >
              {MEAL_SLOTS.map((option) => (
                <Chip
                  key={option}
                  isSelected={option === slot}
                  onToggle={() => {
                    onSlotChange(option);
                  }}
                  className="shrink-0"
                >
                  {tOption('meal_slot', option)}
                </Chip>
              ))}
            </div>
          )}
        </div>
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <m.div
            key={
              view.name === 'amount'
                ? `amount-${view.food.id}`
                : `${view.name}-${'purpose' in view ? view.purpose : ''}`
            }
            custom={direction}
            variants={slide}
            initial="initial"
            animate="enter"
            exit="exit"
          >
            {content()}
          </m.div>
        </AnimatePresence>
      </div>
      {actions.dialog}
    </Sheet>
  );
};
