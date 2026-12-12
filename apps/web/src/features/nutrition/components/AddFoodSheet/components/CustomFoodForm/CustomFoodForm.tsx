import { useState } from 'react';

import { userFoodInputSchema } from '@hayde/domain';

import { Button } from '@design/primitives/Button';
import { TextField } from '@design/primitives/TextField';
import { errorMessage } from '@shared/api/apiError';
import { t, type TranslationKey } from '@shared/i18n/t';

import { useCreateUserFood } from '../../../../api/foods.queries';

import type { FoodOption } from '../../../../model/nutrition.types';

interface CustomFoodFormProps {
  initialName: string;
  onCreated: (food: FoodOption) => void;
}

const FIELDS: readonly { name: string; label: TranslationKey; isRequired: boolean }[] = [
  { name: 'kcal', label: 'nutrition.field.kcal', isRequired: true },
  { name: 'protein_g', label: 'nutrition.field.protein', isRequired: false },
  { name: 'carbs_g', label: 'nutrition.field.carbs', isRequired: false },
  { name: 'fat_g', label: 'nutrition.field.fat', isRequired: false },
];

/** A food from a label: name and the per-100 g values printed on the pack. */
export const CustomFoodForm = ({ initialName, onCreated }: CustomFoodFormProps) => {
  const create = useCreateUserFood();
  const [error, setError] = useState<string | null>(null);

  const submit = (form: HTMLFormElement) => {
    const data = Object.fromEntries(new FormData(form));
    const parsed = userFoodInputSchema.safeParse(data);
    if (!parsed.success) {
      setError(t('nutrition.customInvalid'));
      return;
    }
    setError(null);
    create.mutate(parsed.data, { onSuccess: onCreated });
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit(event.currentTarget);
      }}
      className="flex flex-col gap-4"
      noValidate
    >
      <TextField
        id="food-name"
        name="name"
        label={t('nutrition.field.name')}
        defaultValue={initialName}
        required
        maxLength={120}
        autoComplete="off"
      />
      <TextField
        id="food-brand"
        name="brand"
        label={t('nutrition.field.brand')}
        maxLength={80}
        autoComplete="off"
      />
      <p className="text-content-secondary text-sm">{t('nutrition.per100Hint')}</p>
      <div className="grid grid-cols-2 gap-3">
        {FIELDS.map((field) => (
          <TextField
            key={field.name}
            id={`food-${field.name}`}
            name={field.name}
            label={t(field.label)}
            inputMode="decimal"
            required={field.isRequired}
            autoComplete="off"
          />
        ))}
      </div>
      <TextField
        id="food-serving"
        name="serving_g"
        label={t('nutrition.field.serving')}
        inputMode="numeric"
        autoComplete="off"
      />
      {(error ?? create.error) && (
        <p role="alert" className="text-danger text-sm">
          {error ?? errorMessage(create.error)}
        </p>
      )}
      <Button type="submit" size="lg" isLoading={create.isPending}>
        {t('nutrition.saveFood')}
      </Button>
    </form>
  );
};
