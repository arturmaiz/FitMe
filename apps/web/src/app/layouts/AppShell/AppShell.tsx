import { NavLink, Outlet } from 'react-router';

import { Button } from '@design/primitives/Button';
import { useSession, useSignOut } from '@features/auth';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

const NAV_ITEMS = [
  { to: '/', label: 'nav.today', end: true },
  { to: '/workouts', label: 'nav.workouts', end: false },
  { to: '/progress', label: 'nav.progress', end: false },
  { to: '/goals', label: 'nav.goals', end: false },
  { to: '/injuries', label: 'nav.injuries', end: false },
  { to: '/profile', label: 'nav.profile', end: false },
] as const;

const linkClasses = ({ isActive }: { isActive: boolean }) =>
  cn(
    'flex min-h-11 items-center justify-center rounded-xl px-3 text-sm font-medium transition-colors md:justify-start',
    isActive
      ? 'bg-[var(--color-surface-2)] text-[var(--color-content-primary)]'
      : 'text-[var(--color-content-secondary)] hover:text-[var(--color-content-primary)]',
  );

/** Sidebar on desktop, bottom tab bar on mobile. */
export const AppShell = () => {
  const { session } = useSession();
  const signOut = useSignOut();

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[14rem_1fr]">
      <aside className="hidden flex-col gap-6 border-r border-[var(--color-border)] p-4 md:flex">
        <p className="px-3 text-xl font-semibold tracking-tight">{t('app.name')}</p>
        <nav aria-label={t('nav.label')} className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={linkClasses}>
              {t(item.label)}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto flex flex-col gap-2 px-3">
          <p className="truncate text-xs text-[var(--color-content-muted)]">
            {session?.user.email}
          </p>
          <Button
            variant="secondary"
            isLoading={signOut.isPending}
            onClick={() => {
              signOut.mutate();
            }}
          >
            {t('auth.signOut')}
          </Button>
        </div>
      </aside>

      <header className="flex items-center justify-between border-b border-[var(--color-border)] px-4 py-3 md:hidden">
        <p className="text-lg font-semibold tracking-tight">{t('app.name')}</p>
        <Button
          variant="ghost"
          isLoading={signOut.isPending}
          onClick={() => {
            signOut.mutate();
          }}
        >
          {t('auth.signOut')}
        </Button>
      </header>

      <main className="mx-auto w-full max-w-4xl px-4 pt-6 pb-28 sm:px-6 md:pb-10">
        <Outlet />
      </main>

      <nav
        aria-label={t('nav.label')}
        className="fixed inset-x-0 bottom-0 grid grid-cols-6 gap-1 border-t border-[var(--color-border)] bg-[var(--color-surface-1)] px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden"
      >
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={linkClasses}>
            <span className="truncate text-xs">{t(item.label)}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};
