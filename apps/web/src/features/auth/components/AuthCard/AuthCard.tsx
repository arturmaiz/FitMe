import { type ReactNode } from 'react';

import { Card } from '@design/primitives/Card';
import { t } from '@shared/i18n/t';

interface AuthCardProps {
  title: string;
  children: ReactNode;
  footer: ReactNode;
}

export const AuthCard = ({ title, children, footer }: AuthCardProps) => (
  <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center gap-6 px-6 py-10">
    <div className="text-center">
      <p className="text-3xl font-semibold tracking-tight">{t('app.name')}</p>
      <p className="mt-1 text-sm text-[var(--color-content-secondary)]">{t('app.tagline')}</p>
    </div>
    <Card>
      <h1 className="mb-4 text-xl font-semibold">{title}</h1>
      {children}
    </Card>
    <p className="text-center text-sm text-[var(--color-content-secondary)]">{footer}</p>
  </main>
);
