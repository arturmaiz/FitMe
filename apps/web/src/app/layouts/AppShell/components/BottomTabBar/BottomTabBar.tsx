import { motion } from 'motion/react';
import { NavLink } from 'react-router';

import { DURATION, EASING, SPRING } from '@design/motion';
import { useScrollDirection } from '@shared/hooks/useScrollDirection';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';
import { haptic } from '@shared/utils/haptics';

import { NAV_ITEMS } from '../../navItems';

/** Mobile navigation. Hides while scrolling down and returns on scroll up. */
export const BottomTabBar = () => {
  const scrollDirection = useScrollDirection();

  return (
    <motion.nav
      aria-label={t('nav.primary')}
      initial={false}
      animate={{ y: scrollDirection === 'down' ? '110%' : '0%' }}
      transition={{ duration: DURATION.base, ease: EASING.emphasized }}
      className="glass fixed inset-x-3 bottom-[max(0.75rem,var(--safe-bottom))] z-(--z-nav) rounded-2xl border border-border/70 shadow-3 lg:hidden"
    >
      <ul className="grid grid-cols-5 p-1.5">
        {NAV_ITEMS.map(({ to, labelKey, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === '/'}
              onClick={() => {
                haptic('tap');
              }}
              className="relative flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-xl"
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="tabbar-pill"
                      transition={SPRING.snappy}
                      className="absolute inset-0 rounded-xl bg-surface-3"
                    />
                  )}
                  <motion.span
                    className={cn(
                      'relative transition-colors',
                      isActive ? 'text-accent' : 'text-content-muted',
                    )}
                    animate={{ scale: isActive ? 1.1 : 1, y: isActive ? -1 : 0 }}
                    whileTap={{ scale: 0.85 }}
                    transition={SPRING.bouncy}
                  >
                    <Icon aria-hidden size={22} strokeWidth={isActive ? 2.5 : 2} />
                  </motion.span>
                  <span
                    className={cn(
                      'relative text-[0.6875rem] font-medium transition-colors',
                      isActive ? 'text-content-primary' : 'text-content-muted',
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
    </motion.nav>
  );
};
