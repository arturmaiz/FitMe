import {
  type Control,
  type FieldErrors,
  type UseFormRegister,
  useFieldArray,
} from 'react-hook-form';

import { Button } from '@design/primitives/Button';
import { TextField } from '@design/primitives/TextField';
import { t } from '@shared/i18n/t';

import type { WorkoutFormValues } from '../../../../model/workout.schema';

interface SetRowsProps {
  control: Control<WorkoutFormValues>;
  register: UseFormRegister<WorkoutFormValues>;
  errors: FieldErrors<WorkoutFormValues>['sets'];
  getLastSet: () => WorkoutFormValues['sets'][number] | undefined;
}

const EMPTY_SET: WorkoutFormValues['sets'][number] = {
  exercise_name: '',
  set_number: 1,
  reps: '',
  weight_kg: '',
  duration_seconds: '',
  rpe: '',
};

/** The editable list of sets; "Add set" copies the previous set to speed up logging. */
export const SetRows = ({ control, register, errors, getLastSet }: SetRowsProps) => {
  const { fields, append, remove } = useFieldArray({ control, name: 'sets' });

  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 font-semibold">{t('workout.sets')}</legend>
      {fields.length === 0 && (
        <p className="text-sm text-[var(--color-content-muted)]">{t('workout.noSets')}</p>
      )}
      {fields.map((field, index) => (
        <div
          key={field.id}
          className="grid grid-cols-2 items-end gap-2 rounded-xl bg-[var(--color-surface-2)] p-3 sm:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto]"
        >
          <input type="hidden" {...register(`sets.${index}.set_number`)} />
          <div className="col-span-2 sm:col-span-1">
            <TextField
              id={`set-${field.id}-exercise`}
              label={t('workout.setExercise', { n: index + 1 })}
              error={errors?.[index]?.exercise_name && t('validation.required')}
              {...register(`sets.${index}.exercise_name`)}
            />
          </div>
          <TextField
            id={`set-${field.id}-reps`}
            type="number"
            inputMode="numeric"
            label={t('workout.reps')}
            error={errors?.[index]?.reps && t('validation.invalid')}
            {...register(`sets.${index}.reps`)}
          />
          <TextField
            id={`set-${field.id}-weight`}
            type="number"
            inputMode="decimal"
            step="0.5"
            label={t('workout.weightKg')}
            error={errors?.[index]?.weight_kg && t('validation.invalid')}
            {...register(`sets.${index}.weight_kg`)}
          />
          <TextField
            id={`set-${field.id}-duration`}
            type="number"
            inputMode="numeric"
            label={t('workout.seconds')}
            error={errors?.[index]?.duration_seconds && t('validation.invalid')}
            {...register(`sets.${index}.duration_seconds`)}
          />
          <TextField
            id={`set-${field.id}-rpe`}
            type="number"
            inputMode="numeric"
            min={1}
            max={10}
            label={t('workout.rpe')}
            error={errors?.[index]?.rpe && t('validation.range', { min: 1, max: 10 })}
            {...register(`sets.${index}.rpe`)}
          />
          <Button
            variant="ghost"
            aria-label={t('workout.removeSet', { n: index + 1 })}
            onClick={() => {
              remove(index);
            }}
          >
            ✕
          </Button>
        </div>
      ))}
      <div>
        <Button
          variant="secondary"
          onClick={() => {
            const last = getLastSet();
            append({ ...(last ?? EMPTY_SET), set_number: fields.length + 1 });
          }}
        >
          {t('workout.addSet')}
        </Button>
      </div>
    </fieldset>
  );
};
