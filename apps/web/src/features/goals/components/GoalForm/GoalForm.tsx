import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import {
  ACTIVITIES,
  type Activity,
  EQUIPMENT,
  type Equipment,
  type GoalInput,
  goalInputSchema,
  pickOption,
  PRIMARY_GOALS,
} from '@hayde/domain';

import { Button } from '@design/primitives/Button';
import { Card } from '@design/primitives/Card';
import { Checkbox } from '@design/primitives/Checkbox';
import { CheckboxGroup } from '@design/primitives/CheckboxGroup';
import { SelectField } from '@design/primitives/SelectField';
import { TextField } from '@design/primitives/TextField';
import { errorMessage } from '@shared/api/apiError';
import { t, tOption } from '@shared/i18n/t';

import type { Goal } from '../../api/goals.api';
import type { z } from 'zod';

type FormValues = z.input<typeof goalInputSchema>;

const options = (group: string, values: readonly string[]) =>
  values.map((value) => ({ value, label: tOption(group, value) }));

const pickAll = <T extends string>(allowed: readonly T[], values: readonly string[]): T[] =>
  values.flatMap((value) => pickOption(allowed, value) ?? []);

const toFormValues = (goal?: Goal): FormValues => ({
  primary_goal: pickOption(PRIMARY_GOALS, goal?.primary_goal) ?? 'general_fitness',
  target_date: goal?.target_date ?? '',
  days_per_week: String(goal?.days_per_week ?? 3),
  minutes_per_session: String(goal?.minutes_per_session ?? 45),
  equipment: pickAll<Equipment>(EQUIPMENT, goal?.equipment ?? ['none']),
  preferred_activities: pickAll<Activity>(ACTIVITIES, goal?.preferred_activities ?? ['strength']),
  is_active: goal?.is_active ?? true,
});

interface GoalFormProps {
  goal?: Goal;
  isSaving: boolean;
  error: unknown;
  onSubmit: (input: GoalInput) => void;
  onCancel: () => void;
}

export const GoalForm = ({ goal, isSaving, error, onSubmit, onCancel }: GoalFormProps) => {
  const idPrefix = goal?.id ?? 'new';
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues, unknown, GoalInput>({
    resolver: zodResolver(goalInputSchema),
    defaultValues: toFormValues(goal),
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
          id={`${idPrefix}-goal`}
          label={t('goals.primaryGoal')}
          options={options('primary_goal', PRIMARY_GOALS)}
          {...register('primary_goal')}
        />
        <TextField
          id={`${idPrefix}-target`}
          type="date"
          label={t('goals.targetDate')}
          error={errors.target_date && t('validation.invalid')}
          {...register('target_date')}
        />
        <TextField
          id={`${idPrefix}-days`}
          type="number"
          inputMode="numeric"
          min={1}
          max={7}
          label={t('goals.daysPerWeek')}
          error={errors.days_per_week && t('validation.range', { min: 1, max: 7 })}
          {...register('days_per_week')}
        />
        <TextField
          id={`${idPrefix}-minutes`}
          type="number"
          inputMode="numeric"
          min={10}
          max={180}
          step={5}
          label={t('goals.minutesPerSession')}
          error={errors.minutes_per_session && t('validation.range', { min: 10, max: 180 })}
          {...register('minutes_per_session')}
        />
        <div className="sm:col-span-2">
          <CheckboxGroup
            id={`${idPrefix}-activities`}
            legend={t('goals.activities')}
            options={options('activity', ACTIVITIES)}
            error={errors.preferred_activities && t('goals.activitiesRequired')}
            {...register('preferred_activities')}
          />
        </div>
        <div className="sm:col-span-2">
          <CheckboxGroup
            id={`${idPrefix}-equipment`}
            legend={t('goals.equipment')}
            options={options('equipment', EQUIPMENT)}
            {...register('equipment')}
          />
        </div>
        <div className="sm:col-span-2">
          <Checkbox
            id={`${idPrefix}-active`}
            label={t('goals.isActive')}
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
