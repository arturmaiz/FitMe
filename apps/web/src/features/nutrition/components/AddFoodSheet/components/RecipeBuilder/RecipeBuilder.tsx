import { AnimatePresence, m } from 'motion/react';
import { useState } from 'react';

import { recipeInputSchema, scaleNutrients, sumMacros } from '@hayde/domain';

import { Icon } from '@design/icons/Icon';
import { fadeUp } from '@design/motion';
import { Button } from '@design/primitives/Button';
import { TextField } from '@design/primitives/TextField';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';

import { useCreateRecipe } from '../../../../api/foods.queries';
import { formatAmount, formatKcal } from '../../../../utils/formatNutrition';

import type { FoodOption } from '../../../../model/nutrition.types';
import type { RecipeDraft } from './recipeDraft';

interface RecipeBuilderProps {
  draft: RecipeDraft;
  onChange: (draft: RecipeDraft) => void;
  onAddIngredient: () => void;
  onCreated: (food: FoodOption) => void;
}

/**
 * A recipe from ingredients and grams. The total updates as ingredients are added; the
 * database computes the per-100 g values from the cooked weight when it is saved.
 */
export const RecipeBuilder = ({
  draft,
  onChange,
  onAddIngredient,
  onCreated,
}: RecipeBuilderProps) => {
  const create = useCreateRecipe();
  const [isInvalid, setIsInvalid] = useState(false);
  const total = sumMacros(
    draft.items.map(({ food, grams }) =>
      scaleNutrients({ ...food, fiber_g: null, sugar_g: null, sodium_mg: null }, grams),
    ),
  );

  const save = () => {
    const parsed = recipeInputSchema.safeParse({
      name: draft.name,
      cooked_weight_g: draft.cookedWeight,
      serving_g: null,
      items: draft.items.map(({ food, grams }) => ({
        food_id: food.kind === 'food' ? food.id : null,
        user_food_id: food.kind === 'user_food' ? food.id : null,
        grams,
      })),
    });
    setIsInvalid(!parsed.success);
    if (parsed.success) create.mutate(parsed.data, { onSuccess: onCreated });
  };

  return (
    <div className="flex flex-col gap-4">
      <TextField
        id="recipe-name"
        label={t('nutrition.field.recipeName')}
        value={draft.name}
        maxLength={120}
        autoComplete="off"
        onChange={(event) => {
          onChange({ ...draft, name: event.target.value });
        }}
      />
      <div className="flex flex-col gap-1">
        <h3 className="text-base">{t('nutrition.ingredients')}</h3>
        <ul className="flex flex-col">
          <AnimatePresence initial={false}>
            {draft.items.map(({ food, grams }, index) => (
              <m.li
                key={`${food.kind}:${food.id}:${String(index)}`}
                layout
                variants={fadeUp}
                initial="initial"
                animate="enter"
                exit="exit"
                className="border-border flex min-h-12 items-center gap-2 border-b"
              >
                <span className="min-w-0 flex-1 truncate text-sm">{food.name}</span>
                <span className="text-content-secondary text-sm tabular">
                  {formatAmount(grams, food.unit)}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  className="size-11 px-0"
                  aria-label={t('nutrition.removeIngredient', { name: food.name })}
                  onClick={() => {
                    onChange({ ...draft, items: draft.items.filter((_, i) => i !== index) });
                  }}
                >
                  <Icon name="close" size={16} />
                </Button>
              </m.li>
            ))}
          </AnimatePresence>
        </ul>
        <Button variant="secondary" size="sm" className="mt-2 self-start" onClick={onAddIngredient}>
          <Icon name="plus" size={16} />
          {t('nutrition.addIngredient')}
        </Button>
      </div>
      <TextField
        id="recipe-weight"
        label={t('nutrition.field.cookedWeight')}
        hint={t('nutrition.cookedWeightHint')}
        inputMode="numeric"
        value={draft.cookedWeight}
        onChange={(event) => {
          onChange({ ...draft, cookedWeight: event.target.value.replace(/\D/g, '') });
        }}
      />
      {draft.items.length > 0 && (
        <p className="text-content-secondary text-sm tabular">
          {t('nutrition.recipeTotal', { kcal: formatKcal(total.kcal), n: draft.items.length })}
        </p>
      )}
      {(isInvalid || create.error) && (
        <p role="alert" className="text-danger text-sm">
          {isInvalid ? t('nutrition.recipeInvalid') : errorMessage(create.error)}
        </p>
      )}
      <Button size="lg" isLoading={create.isPending} onClick={save}>
        {t('nutrition.saveRecipe')}
      </Button>
    </div>
  );
};
