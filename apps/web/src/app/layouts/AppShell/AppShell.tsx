import { lazy, Suspense, useLayoutEffect, useRef } from 'react';
import { Outlet, useLocation, useNavigation } from 'react-router';

import { NavigationProgress } from '@design/feedback/NavigationProgress';
import { LogoMark } from '@design/icons/LogoMark';
import { Button } from '@design/primitives/Button';
import { PageTransition } from '@design/transitions/PageTransition';
import { useSignOut } from '@features/auth';
import { t } from '@shared/i18n/t';

import { BottomTabBar } from './components/BottomTabBar';
import { Sidebar } from './components/Sidebar';
import { ThemeToggle } from './components/ThemeToggle';
import { useNavDirection } from './useNavDirection';

// Drains the offline workout outbox; loaded after the shell so it stays out of the entry chunk.
const WorkoutSync = lazy(async () => ({
  default: (await import('@features/workout')).WorkoutSync,
}));

/** Sidebar on desktop, a top bar and a bottom tab bar on mobile, with animated route changes. */
export const AppShell = () => {
  const { pathname } = useLocation();
  const navigation = useNavigation();
  const direction = useNavDirection(pathname);
  const signOut = useSignOut();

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
      className="min-h-dvh md:grid md:grid-cols-[15rem_1fr]"
    >
      <NavigationProgress isActive={navigation.state === 'loading'} />
      <Suspense fallback={null}>
        <WorkoutSync />
      </Suspense>
      <Sidebar />

      <header className="glass border-border sticky top-0 z-(--z-sticky) flex items-center justify-between border-b px-4 pt-[env(safe-area-inset-top)] md:hidden">
        <p className="type-display flex min-h-14 items-center gap-2 text-xl">
          <LogoMark size={28} />
          {t('app.name')}
        </p>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="sm"
            isLoading={signOut.isPending}
            onClick={() => {
              signOut.mutate();
            }}
          >
            {t('auth.signOut')}
          </Button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl px-4 pt-6 pb-32 sm:px-6 md:pt-10 md:pb-12">
        <PageTransition transitionKey={pathname} direction={direction}>
          <Outlet />
        </PageTransition>
      </main>

      <BottomTabBar isDocked={isCoach} />
    </div>
  );
};
