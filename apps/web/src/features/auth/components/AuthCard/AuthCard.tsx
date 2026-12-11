import { type ReactNode } from 'react';

import { LogoMark } from '@design/icons/LogoMark';
import { Card } from '@design/primitives/Card';
import { t } from '@shared/i18n/t';

interface AuthCardProps {
  title: string;
  children: ReactNode;
  footer: ReactNode;
}

/** Signed-out screens: the promise set large and left-aligned, then the form. */
export const AuthCard = ({ title, children, footer }: AuthCardProps) => (
  <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-8 px-6 py-10">
    <div className="flex flex-col items-start gap-5">
      <p className="type-display flex items-center gap-2 text-2xl">
        <LogoMark size={32} />
        {t('app.name')}
      </p>
      <p className="type-display text-3xl">{t('app.tagline')}</p>
    </div>
    <Card>
      <h1 className="mb-4 text-xl">{title}</h1>
      {children}
    </Card>
    <p className="text-content-secondary text-sm">{footer}</p>
  </main>
);
