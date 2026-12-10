import { motion } from 'motion/react';
import { NavLink } from 'react-router';

import { LogoMark } from '@design/icons';
import { SPRING } from '@design/motion';
import { ThemeToggle } from '@design/theme';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

import { NAV_ITEMS } from '../../navItems';

/** Desktop navigation (lg and up). */
export const Sidebar = () => (
  <aside className="fixed inset-y-0 left-0 z-(--z-nav) hidden w-64 flex-col border-r border-border/60 bg-surface-0 px-4 py-6 lg:flex">
    <div className="flex items-center gap-3 px-3 pb-8">
      <LogoMark size={32} />
      <span className="text-title-sm font-semibold tracking-tight">{t('app.name')}</span>
    </div>
    <nav aria-label={t('nav.primary')} className="flex-1">
      <ul className="flex flex-col gap-1">
        {NAV_ITEMS.map(({ to, labelKey, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === '/'}
              className="relative flex min-h-11 items-center gap-3 rounded-lg px-3 text-body font-medium"
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="sidebar-pill"
                      transition={SPRING.snappy}
                      className="absolute inset-0 rounded-lg bg-surface-2"
                    />
                  )}
                  <Icon
                    aria-hidden
                    size={20}
                    strokeWidth={isActive ? 2.5 : 2}
                    className={cn('relative', isActive ? 'text-accent' : 'text-content-muted')}
                  />
                  <span
                    className={cn(
                      'relative transition-colors',
                      isActive
                        ? 'text-content-primary'
                        : 'text-content-secondary hover:text-content-primary',
                    )}
                  >
                    {t(labelKey)}
                  </span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
    <div className="flex items-center justify-between px-1">
      <span className="text-caption text-content-muted">{t('theme.label')}</span>
      <ThemeToggle />
    </div>
  </aside>
);
