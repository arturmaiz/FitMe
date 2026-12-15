import { m } from 'motion/react';
import { Dialog } from 'radix-ui';
import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation, useNavigation } from 'react-router';

import { NavigationProgress } from '@design/feedback/NavigationProgress';
import { Icon } from '@design/icons/Icon';
import { LogoMark } from '@design/icons/LogoMark';
import { SPRING } from '@design/motion';
import { PageTransition } from '@design/transitions/PageTransition';
import { t } from '@shared/i18n/t';
import { cn } from '@shared/utils/cn';

import { Sidebar } from './components/Sidebar';
import { useNavDirection } from './useNavDirection';

// Drains the offline workout outbox; loaded after the shell so it stays out of the entry chunk.
const WorkoutSync = lazy(async () => ({
  default: (await import('@features/workout')).WorkoutSync,
}));

/** Shared navigation, presented as a collapsible rail or a modal drawer. */
export const AppShell = () => {
  const { pathname } = useLocation();
  const navigation = useNavigation();
  const direction = useNavDirection(pathname);
  const [isOpen, setIsOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  const shell = useRef<HTMLDivElement>(null);
  const isCoach = pathname.replace(/\/$/, '') === '/coach';

  useLayoutEffect(() => {
    const viewport = window.visualViewport;
    const element = shell.current;
    if (!isCoach || !viewport || !element) return;
    const resize = () => {
      if (viewport.scale === 1) {
        element.style.setProperty('--coach-height', `${String(viewport.height)}px`);
      }
    };
    resize();
    viewport.addEventListener('resize', resize);
    return () => {
      viewport.removeEventListener('resize', resize);
      element.style.removeProperty('--coach-height');
    };
  }, [isCoach]);

  return (
    <div
      ref={shell}
      data-coach-shell={isCoach || undefined}
      className={cn(
        'relative min-h-dvh md:grid',
        isCollapsed ? 'md:grid-cols-[4.25rem_minmax(0,1fr)]' : 'md:grid-cols-[16rem_minmax(0,1fr)]',
      )}
    >
      <NavigationProgress isActive={navigation.state === 'loading'} />
      <Suspense fallback={null}>
        <WorkoutSync />
      </Suspense>
      <aside className="sticky top-0 hidden h-dvh md:block">
        <Sidebar
          isCollapsed={isCollapsed}
          onToggle={() => {
            setIsCollapsed((current) => !current);
          }}
        />
      </aside>
      <header
        className={cn(
          'z-(--z-nav) flex items-center gap-2 pt-[env(safe-area-inset-top)] md:hidden',
          isCoach
            ? 'absolute top-0 left-2 h-[calc(3.75rem+env(safe-area-inset-top))]'
            : 'bg-surface-0/95 sticky top-0 min-h-[calc(3.75rem+env(safe-area-inset-top))] px-2 backdrop-blur-xl',
        )}
      >
        <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
          <Dialog.Trigger
            aria-label={t('nav.open')}
            className="hover:bg-surface-2 grid size-11 place-items-center rounded-full"
          >
            <Icon name="menu" size={22} />
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="bg-scrim fixed inset-0 z-(--z-overlay)" />
            <Dialog.Content asChild aria-describedby={undefined}>
              <m.div
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                transition={SPRING.snappy}
                className="fixed inset-y-0 left-0 z-(--z-sheet) w-[min(85vw,20rem)]"
              >
                <Dialog.Title className="sr-only">{t('nav.label')}</Dialog.Title>
                <Sidebar
                  onClose={() => {
                    setIsOpen(false);
                  }}
                />
              </m.div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
        {!isCoach && (
          <>
            <Link to="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
              <LogoMark size={28} />
              {t('app.name')}
            </Link>
            <Link
              to="/coach"
              className="bg-surface-2 ml-auto mr-1 flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-medium"
            >
              <Icon name="coach" size={18} />
              {t('nav.coach')}
            </Link>
          </>
        )}
      </header>
      <main
        className={cn(
          'mx-auto w-full min-w-0',
          !isCoach &&
            'max-w-4xl px-5 pt-5 pb-[calc(3rem+env(safe-area-inset-bottom))] sm:px-8 md:pt-12',
        )}
      >
        <PageTransition transitionKey={pathname} direction={direction}>
          <Outlet />
        </PageTransition>
      </main>
    </div>
  );
};
