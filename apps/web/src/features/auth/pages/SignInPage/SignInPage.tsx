import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router';

import { Button } from '@design/primitives/Button';
import { TextField } from '@design/primitives/TextField';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';

import { signIn } from '../../api/auth.api';
import { AuthCard } from '../../components/AuthCard';
import { type Credentials, credentialsSchema } from '../../model/auth.schema';

interface LocationState {
  from?: string;
}

export const SignInPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as LocationState | null)?.from ?? '/';
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Credentials>({ resolver: zodResolver(credentialsSchema) });

  const mutation = useMutation({
    mutationFn: signIn,
    onSuccess: () => {
      void navigate(from, { replace: true });
    },
  });

  return (
    <AuthCard
      title={t('auth.signIn.title')}
      footer={
        <>
          {t('auth.signIn.noAccount')}{' '}
          <Link to="/sign-up" className="font-medium text-[var(--color-accent)]">
            {t('auth.signUp.title')}
          </Link>
        </>
      }
    >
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
          autoComplete="current-password"
          label={t('auth.password')}
          error={errors.password && t('validation.password')}
          {...register('password')}
        />
        {mutation.isError && (
          <p role="alert" className="text-sm text-[var(--color-danger)]">
            {errorMessage(mutation.error)}
          </p>
        )}
        <Button type="submit" isLoading={mutation.isPending}>
          {t('auth.signIn.submit')}
        </Button>
      </form>
    </AuthCard>
  );
};
