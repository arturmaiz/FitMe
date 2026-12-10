import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import {
  EXPERIENCE_LEVELS,
  pickOption,
  type ProfileInput,
  profileInputSchema,
  SEXES,
  UNIT_SYSTEMS,
} from '@hayde/domain';

import { Button } from '@design/primitives/Button';
import { SelectField } from '@design/primitives/SelectField';
import { TextField } from '@design/primitives/TextField';
import { errorMessage } from '@shared/api/apiError';
import { t, tOption } from '@shared/i18n/t';

import { useUpdateProfile } from '../../api/profile.queries';

import type { Profile } from '../../api/profile.api';
import type { z } from 'zod';

type ProfileFormValues = z.input<typeof profileInputSchema>;

const options = (group: string, values: readonly string[]) =>
  values.map((value) => ({ value, label: tOption(group, value) }));

const toFormValues = (profile: Profile): ProfileFormValues => ({
  display_name: profile.display_name ?? '',
  birth_year: profile.birth_year ?? '',
  sex: pickOption(SEXES, profile.sex),
  height_cm: profile.height_cm ?? '',
  weight_kg: profile.weight_kg ?? '',
  experience_level: pickOption(EXPERIENCE_LEVELS, profile.experience_level),
  units: pickOption(UNIT_SYSTEMS, profile.units) ?? 'metric',
  timezone: profile.timezone,
});

interface ProfileFormProps {
  profile: Profile;
}

export const ProfileForm = ({ profile }: ProfileFormProps) => {
  const mutation = useUpdateProfile();
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm<ProfileFormValues, unknown, ProfileInput>({
    resolver: zodResolver(profileInputSchema),
    defaultValues: toFormValues(profile),
  });

  const nullable = { setValueAs: (value: string) => (value === '' ? null : value) };

  return (
    <form
      noValidate
      className="grid gap-4 sm:grid-cols-2"
      onSubmit={(event) => {
        void handleSubmit((input) => {
          mutation.mutate(
            { id: profile.id, input },
            {
              onSuccess: (saved) => {
                reset(toFormValues(saved));
              },
            },
          );
        })(event);
      }}
    >
      <TextField
        id="display_name"
        label={t('profile.displayName')}
        autoComplete="nickname"
        error={errors.display_name && t('validation.invalid')}
        {...register('display_name')}
      />
      <TextField
        id="birth_year"
        type="number"
        inputMode="numeric"
        label={t('profile.birthYear')}
        error={errors.birth_year && t('validation.range', { min: 1900, max: 2100 })}
        {...register('birth_year')}
      />
      <SelectField
        id="sex"
        label={t('profile.sex')}
        placeholder={t('common.notSet')}
        options={options('sex', SEXES)}
        {...register('sex', nullable)}
      />
      <SelectField
        id="experience_level"
        label={t('profile.experience')}
        placeholder={t('common.notSet')}
        options={options('experience_level', EXPERIENCE_LEVELS)}
        {...register('experience_level', nullable)}
      />
      <TextField
        id="height_cm"
        type="number"
        inputMode="decimal"
        step="0.1"
        label={t('profile.heightCm')}
        error={errors.height_cm && t('validation.range', { min: 50, max: 280 })}
        {...register('height_cm')}
      />
      <TextField
        id="weight_kg"
        type="number"
        inputMode="decimal"
        step="0.1"
        label={t('profile.weightKg')}
        error={errors.weight_kg && t('validation.range', { min: 20, max: 400 })}
        {...register('weight_kg')}
      />
      <SelectField
        id="units"
        label={t('profile.units')}
        options={options('units', UNIT_SYSTEMS)}
        {...register('units')}
      />
      <TextField
        id="timezone"
        label={t('profile.timezone')}
        error={errors.timezone && t('validation.required')}
        {...register('timezone')}
      />
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <Button type="submit" isLoading={mutation.isPending} disabled={!isDirty}>
          {t('common.save')}
        </Button>
        {mutation.isSuccess && !isDirty && (
          <p role="status" className="text-sm text-[var(--color-accent)]">
            {t('common.saved')}
          </p>
        )}
        {mutation.isError && (
          <p role="alert" className="text-sm text-[var(--color-danger)]">
            {errorMessage(mutation.error)}
          </p>
        )}
      </div>
    </form>
  );
};
