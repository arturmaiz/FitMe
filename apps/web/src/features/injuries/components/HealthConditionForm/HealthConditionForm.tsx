import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import {
  BODY_REGIONS,
  BODY_SIDES,
  type BodyRegion,
  type BodySide,
  CONDITION_TYPES,
  type HealthConditionInput,
  healthConditionInputSchema,
  pickOption,
  SEVERITIES,
} from '@hayde/domain';

import { Button } from '@design/primitives/Button';
import { Card } from '@design/primitives/Card';
import { Checkbox } from '@design/primitives/Checkbox';
import { SelectField } from '@design/primitives/SelectField';
import { TextAreaField } from '@design/primitives/TextAreaField';
import { errorMessage } from '@shared/api/apiError';
import { t, tOption } from '@shared/i18n/t';

import type { HealthCondition } from '../../api/injuries.api';
import type { z } from 'zod';

type FormValues = z.input<typeof healthConditionInputSchema>;

const options = (group: string, values: readonly (string | number)[]) =>
  values.map((value) => ({ value: String(value), label: tOption(group, value) }));

const toFormValues = (
  condition?: HealthCondition,
  initialRegion: BodyRegion = 'knee',
  initialSide: BodySide = 'both',
): FormValues => ({
  body_region: pickOption(BODY_REGIONS, condition?.body_region) ?? initialRegion,
  side: pickOption(BODY_SIDES, condition?.side) ?? initialSide,
  condition_type: pickOption(CONDITION_TYPES, condition?.condition_type) ?? 'chronic_pain',
  severity: String(condition?.severity ?? 1),
  notes: condition?.notes ?? '',
  is_active: condition?.is_active ?? true,
});

interface HealthConditionFormProps {
  condition?: HealthCondition;
  /** Prefills a new condition, e.g. from a tap on the body map. */
  initialRegion?: BodyRegion;
  initialSide?: BodySide;
  isSaving: boolean;
  error: unknown;
  onSubmit: (input: HealthConditionInput) => void;
  onCancel: () => void;
}

export const HealthConditionForm = ({
  condition,
  initialRegion,
  initialSide,
  isSaving,
  error,
  onSubmit,
  onCancel,
}: HealthConditionFormProps) => {
  const idPrefix = condition?.id ?? 'new';
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues, unknown, HealthConditionInput>({
    resolver: zodResolver(healthConditionInputSchema),
    defaultValues: toFormValues(condition, initialRegion, initialSide),
  });

  return (
    <Card>
      <form
        noValidate
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(event) => {
          void handleSubmit(onSubmit)(event);
        }}
      >
        <SelectField
          id={`${idPrefix}-region`}
          label={t('injuries.region')}
          options={options('body_region', BODY_REGIONS)}
          {...register('body_region')}
        />
        <SelectField
          id={`${idPrefix}-side`}
          label={t('injuries.side')}
          options={options('side', BODY_SIDES)}
          {...register('side')}
        />
        <SelectField
          id={`${idPrefix}-type`}
          label={t('injuries.type')}
          options={options('condition_type', CONDITION_TYPES)}
          {...register('condition_type')}
        />
        <SelectField
          id={`${idPrefix}-severity`}
          label={t('injuries.severity')}
          options={options('severity', SEVERITIES)}
          {...register('severity')}
        />
        <div className="sm:col-span-2">
          <TextAreaField
            id={`${idPrefix}-notes`}
            label={t('injuries.notes')}
            maxLength={500}
            error={errors.notes && t('validation.tooLong', { max: 500 })}
            {...register('notes')}
          />
        </div>
        <div className="sm:col-span-2">
          <Checkbox
            id={`${idPrefix}-active`}
            label={t('injuries.isActive')}
            {...register('is_active')}
          />
        </div>
        {error !== null && (
          <p role="alert" className="text-sm text-[var(--color-danger)] sm:col-span-2">
            {errorMessage(error)}
          </p>
        )}
        <div className="flex gap-3 sm:col-span-2">
          <Button type="submit" isLoading={isSaving}>
            {t('common.save')}
          </Button>
          <Button variant="ghost" onClick={onCancel}>
            {t('common.cancel')}
          </Button>
        </div>
      </form>
    </Card>
  );
};
