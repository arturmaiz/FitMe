import { m } from 'motion/react';
import { NavLink } from 'react-router';

import { Icon } from '@design/icons/Icon';
import { LogoMark } from '@design/icons/LogoMark';
import { SPRING } from '@design/motion';
import { Button } from '@design/primitives/Button';
import { useSession, useSignOut } from '@features/auth';
import { useOptIns } from '@shared/api/optIns';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

import { visibleNavItems } from '../../navItems';
import { ThemeToggle } from '../ThemeToggle';

/** Desktop navigation with the same sliding active pill as the mobile tab bar. */
export const Sidebar = () => {
  const { session } = useSession();
  const signOut = useSignOut();
  const optIns = useOptIns();

  return (
    <aside className="border-border sticky top-0 hidden h-dvh flex-col gap-6 border-r p-4 md:flex">
      <div className="flex items-center justify-between px-2">
        <p className="type-display flex items-center gap-2.5 text-2xl">
          <LogoMark size={32} />
          {t('app.name')}
        </p>
        <ThemeToggle />
      </div>
      <nav aria-label={t('nav.label')}>
        <ul className="flex flex-col gap-1">
          {visibleNavItems(optIns.data?.nutrition === true).map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'relative flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium transition-colors',
                    isActive
                      ? 'text-content-primary'
                      : 'text-content-secondary hover:text-content-primary',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <m.span
                        layoutId="sidebar-pill"
                        transition={SPRING.snappy}
                        className="bg-surface-2 absolute inset-0 rounded-xl"
                      />
                    )}
                    <Icon name={item.icon} className={cn('relative', isActive && 'text-accent')} />
                    <span className="relative">{t(item.label)}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-auto flex flex-col gap-2 px-2">
        <p className="text-content-muted truncate text-xs">{session?.user.email}</p>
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
  );
};
