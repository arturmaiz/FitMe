import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';

import { StateMessage } from '@design/feedback/StateMessage';
import { Button } from '@design/primitives/Button';
import { TextField } from '@design/primitives/TextField';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';

import { signUp } from '../../api/auth.api';
import { AuthCard } from '../../components/AuthCard';
import { type Credentials, credentialsSchema } from '../../model/auth.schema';

export const SignUpPage = () => {
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<Credentials>({ resolver: zodResolver(credentialsSchema) });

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
        <StateMessage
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
