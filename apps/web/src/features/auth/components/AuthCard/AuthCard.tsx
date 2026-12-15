import { useMutation } from '@tanstack/react-query';
import { type ReactNode } from 'react';

import { Button } from '@design/primitives/Button';
import { CoachMark } from '@design/primitives/CoachMark';
import { t } from '@shared/i18n/t';

import { signInWithGoogle } from '../../api/auth.api';

interface AuthCardProps {
  title: string;
  children: ReactNode;
  footer: ReactNode;
}

/** Signed-out screens: a single column with a clear primary action. */
export const AuthCard = ({ title, children, footer }: AuthCardProps) => {
  const google = useMutation({ mutationFn: signInWithGoogle });
  const failed = [window.location.search, window.location.hash.slice(1)].some((params) =>
    new URLSearchParams(params).has('error'),
  );
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-8 px-6 py-10">
      <div className="flex flex-col items-center gap-5 text-center">
        <p className="type-display flex items-center gap-2 text-2xl">
          <CoachMark size={52} />
          {t('app.name')}
        </p>
        <p className="text-content-secondary text-sm">{t('app.tagline')}</p>
      </div>
      <section>
        <h1 className="type-display mb-6 text-center text-3xl">{title}</h1>
        <Button
          type="button"
          variant="secondary"
          className="w-full"
          isLoading={google.isPending}
          onClick={() => {
            google.mutate();
          }}
        >
          {t('auth.google')}
        </Button>
        {(google.isError || failed) && (
          <p role="alert" className="text-danger mt-3 text-center text-sm">
            {t('auth.googleError')}
          </p>
        )}
        <p className="text-content-secondary my-4 text-center text-sm">{t('auth.or')}</p>
        {children}
      </section>
      <p className="text-content-secondary text-center text-sm">{footer}</p>
    </main>
  );
};
