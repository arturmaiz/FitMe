import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import {
  EXPERIENCE_LEVELS,
  type OnboardingBodyInput,
  onboardingBodySchema,
  pickOption,
  SEXES,
} from '@hayde/domain';

import { SelectField } from '@design/primitives/SelectField';
import { TextField } from '@design/primitives/TextField';
import type { Profile } from '@features/profile';
import { t, tOption } from '@shared/i18n/t';

import { StepLayout } from '../StepLayout';

import type { StepNavigation } from '../../model/onboarding.types';
import type { z } from 'zod';

type FormValues = z.input<typeof onboardingBodySchema>;

const options = (group: string, values: readonly string[]) =>
  values.map((value) => ({ value, label: tOption(group, value) }));

const nullable = { setValueAs: (value: string) => (value === '' ? null : value) };

const toFormValues = (profile: Profile): FormValues => ({
  birth_year: profile.birth_year ?? '',
  sex: pickOption(SEXES, profile.sex),
  height_cm: profile.height_cm ?? '',
  weight_kg: profile.weight_kg ?? '',
  experience_level: pickOption(EXPERIENCE_LEVELS, profile.experience_level) ?? '',
});

interface BodyStepProps extends StepNavigation {
  profile: Profile;
  onContinue: (body: OnboardingBodyInput) => void;
}

export const BodyStep = ({ profile, onContinue, ...navigation }: BodyStepProps) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues, unknown, OnboardingBodyInput>({
    resolver: zodResolver(onboardingBodySchema),
    defaultValues: toFormValues(profile),
  });

  return (
    <StepLayout
      title={t('onboarding.body.title')}
      description={t('onboarding.body.description')}
      onContinue={() => {
        void handleSubmit(onContinue)();
      }}
      {...navigation}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <SelectField
            id="onboarding-experience"
            label={t('profile.experience')}
            placeholder={t('onboarding.body.choose')}
            options={options('experience_level', EXPERIENCE_LEVELS)}
            error={errors.experience_level && t('validation.required')}
            {...register('experience_level')}
          />
        </div>
        <TextField
          id="onboarding-birth-year"
          label={t('profile.birthYear')}
          inputMode="numeric"
          autoComplete="bday-year"
          error={errors.birth_year && t('validation.range', { min: 1900, max: 2100 })}
          {...register('birth_year')}
        />
        <SelectField
          id="onboarding-sex"
          label={t('profile.sex')}
          placeholder={t('common.notSet')}
          options={options('sex', SEXES)}
          {...register('sex', nullable)}
        />
        <TextField
          id="onboarding-height"
          label={t('profile.heightCm')}
          inputMode="decimal"
          error={errors.height_cm && t('validation.range', { min: 50, max: 280 })}
          {...register('height_cm')}
        />
        <TextField
          id="onboarding-weight"
          label={t('profile.weightKg')}
          inputMode="decimal"
          error={errors.weight_kg && t('validation.range', { min: 20, max: 400 })}
          {...register('weight_kg')}
        />
      </div>
      <p className="text-content-muted text-sm">{t('onboarding.body.hint')}</p>
    </StepLayout>
  );
};
