import { m } from 'motion/react';
import { NavLink } from 'react-router';

import { Icon } from '@design/icons/Icon';
import { SPRING } from '@design/motion';
import { useOptIns } from '@shared/api/optIns';
import { useScrollDirection } from '@shared/hooks/useScrollDirection';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';
import { haptic } from '@shared/utils/haptics';

import { visibleNavItems } from '../../navItems';

/**
 * Mobile navigation. The active pill slides between tabs (a shared `layoutId`), the icon springs
 * on tap, and the bar slides away while scrolling down and returns on the first scroll up.
 */
export const BottomTabBar = ({ isDocked = false }: { isDocked?: boolean }) => {
  const isHidden = useScrollDirection() === 'down';
  const optIns = useOptIns();
  const tabs = visibleNavItems(optIns.data?.nutrition === true).filter((item) => item.isInTabBar);

  return (
    <m.nav
      aria-label={t('nav.label')}
      initial={false}
      animate={{ y: isHidden && !isDocked ? '110%' : '0%' }}
      transition={SPRING.gentle}
      className="glass border-border fixed inset-x-0 bottom-0 z-(--z-nav) border-t px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden"
    >
      <ul
        className="grid"
        style={{ gridTemplateColumns: `repeat(${String(tabs.length)}, minmax(0, 1fr))` }}
      >
        {tabs.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              onClick={() => {
                haptic('tap');
              }}
              className={({ isActive }) =>
                cn(
                  'relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl text-[0.68rem] font-medium transition-colors',
                  isActive ? 'text-content-primary' : 'text-content-muted',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <m.span
                      layoutId="tab-pill"
                      transition={SPRING.snappy}
                      className="bg-surface-3 absolute inset-x-1.5 inset-y-0.5 rounded-xl"
                    />
                  )}
                  <m.span
                    className={cn('relative', isActive && 'text-accent')}
                    animate={{ scale: isActive ? 1.08 : 1, y: isActive ? -1 : 0 }}
                    whileTap={{ scale: 0.85 }}
                    transition={SPRING.bouncy}
                  >
                    <Icon name={item.icon} size={22} />
                  </m.span>
                  <span className="relative truncate">{t(item.label)}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </m.nav>
  );
};
