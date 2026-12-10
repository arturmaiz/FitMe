import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { type BodyMetricInput, bodyMetricInputSchema } from '@hayde/domain';

import { Button } from '@design/primitives/Button';
import { TextField } from '@design/primitives/TextField';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';
import { todayIsoDate } from '@shared/utils/format/date';

import type { BodyMetric } from '../../api/progress.api';
import type { z } from 'zod';

type FormValues = z.input<typeof bodyMetricInputSchema>;

const toFormValues = (metric?: BodyMetric): FormValues => ({
  measured_on: metric?.measured_on ?? todayIsoDate(),
  weight_kg: metric ? String(metric.weight_kg) : '',
  body_fat_pct: metric?.body_fat_pct === null || !metric ? '' : String(metric.body_fat_pct),
  notes: metric?.notes ?? '',
});

interface BodyMetricFormProps {
  metric?: BodyMetric;
  isSaving: boolean;
  error: unknown;
  onSubmit: (input: BodyMetricInput, reset: () => void) => void;
  onCancel?: () => void;
}

export const BodyMetricForm = ({
  metric,
  isSaving,
  error,
  onSubmit,
  onCancel,
}: BodyMetricFormProps) => {
  const idPrefix = metric?.id ?? 'new';
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues, unknown, BodyMetricInput>({
    resolver: zodResolver(bodyMetricInputSchema),
    defaultValues: toFormValues(metric),
  });

  return (
    <form
      noValidate
      className="grid items-start gap-3 sm:grid-cols-[1fr_1fr_1fr_2fr_auto]"
      onSubmit={(event) => {
        void handleSubmit((input) => {
          onSubmit(input, () => {
            reset(toFormValues());
          });
        })(event);
      }}
    >
      <TextField
        id={`${idPrefix}-date`}
        type="date"
        label={t('progress.date')}
        error={errors.measured_on && t('validation.invalid')}
        {...register('measured_on')}
      />
      <TextField
        id={`${idPrefix}-weight`}
        type="number"
        inputMode="decimal"
        step="0.1"
        label={t('progress.weightKg')}
        error={errors.weight_kg && t('validation.range', { min: 20, max: 400 })}
        {...register('weight_kg')}
      />
      <TextField
        id={`${idPrefix}-fat`}
        type="number"
        inputMode="decimal"
        step="0.1"
        label={t('progress.bodyFat')}
        error={errors.body_fat_pct && t('validation.range', { min: 2, max: 70 })}
        {...register('body_fat_pct')}
      />
      <TextField
        id={`${idPrefix}-notes`}
        label={t('progress.notes')}
        maxLength={300}
        error={errors.notes && t('validation.tooLong', { max: 300 })}
        {...register('notes')}
      />
      <div className="flex gap-2 sm:pt-7">
        <Button type="submit" isLoading={isSaving}>
          {metric ? t('common.save') : t('progress.add')}
        </Button>
        {onCancel && (
          <Button variant="ghost" onClick={onCancel}>
            {t('common.cancel')}
          </Button>
        )}
      </div>
      {error !== null && (
        <p role="alert" className="text-sm text-[var(--color-danger)] sm:col-span-5">
          {errorMessage(error)}
        </p>
      )}
    </form>
  );
};
