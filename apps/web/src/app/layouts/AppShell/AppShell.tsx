import { Suspense } from 'react';
import { ScrollRestoration, useLocation, useOutlet } from 'react-router';

import { DelayedFallback, OfflineBanner, Skeleton, TodayCardSkeleton } from '@design/feedback';
import { PageTransition } from '@design/transitions';
import { useOnlineStatus } from '@shared/hooks/useOnlineStatus';
import { t } from '@shared/i18n/t';

import { BottomTabBar } from './components/BottomTabBar';
import { Sidebar } from './components/Sidebar';
import { usePageDirection } from './usePageDirection';

/** Signed-in chrome: sidebar (desktop) or bottom tabs (mobile) around animated route content. */
export const AppShell = () => {
  const { pathname } = useLocation();
  const outlet = useOutlet();
  const direction = usePageDirection(pathname);
  const isOnline = useOnlineStatus();

  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        className="fixed top-2 left-2 z-(--z-tooltip) -translate-y-16 rounded-full bg-accent px-4 py-2 font-semibold text-on-accent focus:translate-y-0"
      >
        {t('nav.skipToContent')}
      </a>
      <OfflineBanner isOffline={!isOnline} />
      <Sidebar />
      <main
        id="main"
        className="mx-auto w-full max-w-3xl overflow-x-clip px-5 pt-[calc(var(--safe-top)+1.5rem)] pb-[calc(var(--safe-bottom)+7rem)] lg:pb-12 lg:pl-[calc(16rem+1.25rem)] lg:max-w-none xl:pr-[calc((100vw-16rem-48rem)/2)] xl:pl-[calc(16rem+(100vw-16rem-48rem)/2)]"
      >
        <PageTransition transitionKey={pathname} direction={direction}>
          <Suspense
            fallback={
              <DelayedFallback>
                <Skeleton shape="text" className="mb-6 w-40 text-headline" />
                <TodayCardSkeleton />
              </DelayedFallback>
            }
          >
            {outlet}
          </Suspense>
        </PageTransition>
      </main>
      <BottomTabBar />
      <ScrollRestoration />
    </div>
  );
};
