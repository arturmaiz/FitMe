import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';

import { EmptyState } from '@design/feedback/EmptyState';
import { Button } from '@design/primitives/Button';
import { PasswordStrengthMeter } from '@design/primitives/PasswordStrengthMeter';
import { TextField } from '@design/primitives/TextField';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';
import { scorePassword } from '@shared/utils/passwordStrength';

import { signUp } from '../../api/auth.api';
import { AuthCard } from '../../components/AuthCard';
import { type Credentials, credentialsSchema } from '../../model/auth.schema';

const STRENGTH_LABELS = [
  '',
  t('password.strength.weak'),
  t('password.strength.fair'),
  t('password.strength.good'),
  t('password.strength.strong'),
] as const;

export const SignUpPage = () => {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    getValues,
    control,
    formState: { errors },
  } = useForm<Credentials>({
    resolver: zodResolver(credentialsSchema),
    defaultValues: { email: '', password: '' },
  });

  const password = useWatch({ control, name: 'password' });

  const mutation = useMutation({
    mutationFn: signUp,
    onSuccess: (needsConfirmation) => {
      if (!needsConfirmation) void navigate('/', { replace: true });
    },
  });

  const footer = (
    <>
      {t('auth.signUp.haveAccount')}{' '}
      <Link to="/sign-in" className="font-medium text-[var(--color-accent)]">
        {t('auth.signIn.title')}
      </Link>
    </>
  );

  if (mutation.isSuccess && mutation.data) {
    return (
      <AuthCard title={t('auth.signUp.checkEmailTitle')} footer={footer}>
        <EmptyState
          illustration="generic"
          title={t('auth.signUp.checkEmail', { email: getValues('email') })}
          description={t('auth.signUp.checkEmailHint')}
        />
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t('auth.signUp.title')} footer={footer}>
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          void handleSubmit((values) => {
            mutation.mutate(values);
          })(event);
        }}
      >
        <TextField
          id="email"
          type="email"
          autoComplete="email"
          label={t('auth.email')}
          error={errors.email && t('validation.email')}
          {...register('email')}
        />
        <TextField
          id="password"
          type="password"
          autoComplete="new-password"
          label={t('auth.password')}
          hint={t('auth.passwordHint')}
          error={errors.password && t('validation.password')}
          {...register('password')}
        />
        <PasswordStrengthMeter score={scorePassword(password)} labels={STRENGTH_LABELS} />
        {mutation.isError && (
          <p role="alert" className="text-sm text-[var(--color-danger)]">
            {errorMessage(mutation.error)}
          </p>
        )}
        <Button type="submit" isLoading={mutation.isPending}>
          {t('auth.signUp.submit')}
        </Button>
      </form>
    </AuthCard>
  );
};
