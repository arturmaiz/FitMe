import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';

import { ACTIVITIES, pickOption } from '@hayde/domain';

import { Button } from '@design/primitives/Button';
import { Card } from '@design/primitives/Card';
import { Checkbox } from '@design/primitives/Checkbox';
import { SelectField } from '@design/primitives/SelectField';
import { TextAreaField } from '@design/primitives/TextAreaField';
import { TextField } from '@design/primitives/TextField';
import { errorMessage } from '@shared/api/apiError';
import { t, tOption } from '@shared/i18n/t';
import { toDateTimeLocal } from '@shared/utils/format/date';

import {
  type WorkoutFormOutput,
  workoutFormSchema,
  type WorkoutFormValues,
} from '../../model/workout.schema';
import { SetRows } from './components/SetRows';

import type { WorkoutWithSets } from '../../api/workout.api';

const ACTIVITY_OPTIONS = ACTIVITIES.map((value) => ({ value, label: tOption('activity', value) }));
const MOOD_OPTIONS = [1, 2, 3, 4, 5].map((value) => ({
  value: String(value),
  label: tOption('mood', value),
}));

const toText = (value: number | null): string => (value === null ? '' : String(value));

const toFormValues = (workout?: WorkoutWithSets): WorkoutFormValues => ({
  activity: pickOption(ACTIVITIES, workout?.activity) ?? 'strength',
  title: workout?.title ?? '',
  performed_at: toDateTimeLocal(workout?.performed_at ?? new Date().toISOString()),
  duration_minutes: toText(workout?.duration_minutes ?? null),
  distance_km: toText(workout?.distance_km ?? null),
  rpe: toText(workout?.rpe ?? null),
  mood: toText(workout?.mood ?? null),
  pain_flag: workout?.pain_flag ?? false,
  notes: workout?.notes ?? '',
  // Not editable here, but carried through so editing a guided workout keeps its links.
  plan_session_id: workout?.plan_session_id ?? null,
  sets: (workout?.set_logs ?? []).map((set) => ({
    exercise_id: set.exercise_id,
    pain_flag: set.pain_flag,
    swapped_from_id: set.swapped_from_id,
    exercise_name: set.exercise_name,
    set_number: set.set_number,
    reps: toText(set.reps),
    weight_kg: toText(set.weight_kg),
    duration_seconds: toText(set.duration_seconds),
    rpe: toText(set.rpe),
  })),
});

interface WorkoutFormProps {
  workout?: WorkoutWithSets;
  isSaving: boolean;
  error: unknown;
  onSubmit: (input: WorkoutFormOutput) => void;
  onCancel: () => void;
}

export const WorkoutForm = ({ workout, isSaving, error, onSubmit, onCancel }: WorkoutFormProps) => {
  const {
    register,
    control,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<WorkoutFormValues, unknown, WorkoutFormOutput>({
    resolver: zodResolver(workoutFormSchema),
    defaultValues: toFormValues(workout),
  });
  const activity = useWatch({ control, name: 'activity' });

  return (
    <form
      noValidate
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        void handleSubmit(onSubmit)(event);
      }}
    >
      <Card className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="title"
          label={t('workout.workoutTitle')}
          placeholder={t('workout.titlePlaceholder')}
          error={errors.title && t('validation.required')}
          {...register('title')}
        />
        <SelectField
          id="activity"
          label={t('workout.activity')}
          options={ACTIVITY_OPTIONS}
          {...register('activity')}
        />
        <TextField
          id="performed_at"
          type="datetime-local"
          label={t('workout.performedAt')}
          error={errors.performed_at && t('validation.invalid')}
          {...register('performed_at')}
        />
        <TextField
          id="duration_minutes"
          type="number"
          inputMode="numeric"
          label={t('workout.durationMinutes')}
          error={errors.duration_minutes && t('validation.range', { min: 1, max: 600 })}
          {...register('duration_minutes')}
        />
        {(activity === 'running' || activity === 'hiit') && (
          <TextField
            id="distance_km"
            type="number"
            inputMode="decimal"
            step="0.01"
            label={t('workout.distanceKm')}
            error={errors.distance_km && t('validation.invalid')}
            {...register('distance_km')}
          />
        )}
        <TextField
          id="rpe"
          type="number"
          inputMode="numeric"
          min={1}
          max={10}
          label={t('workout.sessionRpe')}
          hint={t('workout.rpeHint')}
          error={errors.rpe && t('validation.range', { min: 1, max: 10 })}
          {...register('rpe')}
        />
        <SelectField
          id="mood"
          label={t('workout.mood')}
          placeholder={t('common.notSet')}
          options={MOOD_OPTIONS}
          {...register('mood')}
        />
        <div className="sm:col-span-2">
          <TextAreaField
            id="notes"
            label={t('workout.notes')}
            maxLength={1000}
            error={errors.notes && t('validation.tooLong', { max: 1000 })}
            {...register('notes')}
          />
        </div>
        <div className="sm:col-span-2">
          <Checkbox id="pain_flag" label={t('workout.painFlag')} {...register('pain_flag')} />
        </div>
      </Card>

      <Card>
        <SetRows
          control={control}
          register={register}
          errors={errors.sets}
          getLastSet={() => getValues('sets').at(-1)}
        />
      </Card>

      {error !== null && (
        <p role="alert" className="text-sm text-[var(--color-danger)]">
          {errorMessage(error)}
        </p>
      )}
      <div className="flex gap-3">
        <Button type="submit" isLoading={isSaving}>
          {t('workout.save')}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          {t('common.cancel')}
        </Button>
      </div>
    </form>
  );
};
