import { t } from '@shared/i18n/t';

/** Phase 1 placeholder; replaced by the real Today screen in Phase 5. */
export const HomePage = () => (
  <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center gap-4 px-6 text-center">
    <h1 className="text-4xl font-semibold tracking-tight">{t('app.name')}</h1>
    <p className="text-[var(--color-content-secondary)]">{t('app.tagline')}</p>
  </main>
);
