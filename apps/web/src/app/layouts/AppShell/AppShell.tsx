import { lazy, Suspense } from 'react';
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

// Keeps this browser's push subscription registered for the signed-in user.
const PushSync = lazy(async () => ({
  default: (await import('@features/notifications')).PushSync,
}));

/** Sidebar on desktop, a top bar and a bottom tab bar on mobile, with animated route changes. */
export const AppShell = () => {
  const { pathname } = useLocation();
  const navigation = useNavigation();
  const direction = useNavDirection(pathname);
  const signOut = useSignOut();

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[15rem_1fr]">
      <NavigationProgress isActive={navigation.state === 'loading'} />
      <Suspense fallback={null}>
        <WorkoutSync />
        <PushSync />
      </Suspense>
      <Sidebar />

      <header className="glass border-border sticky top-0 z-(--z-sticky) flex items-center justify-between border-b px-4 pt-[env(safe-area-inset-top)] md:hidden">
        <p className="flex min-h-14 items-center gap-2 text-lg font-semibold tracking-tight">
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

      <BottomTabBar />
    </div>
  );
};
