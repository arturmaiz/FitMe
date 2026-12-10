import { QueryClientProvider } from '@tanstack/react-query';
import { lazy, type ReactNode, Suspense } from 'react';

import { MotionProvider } from '@design/motion';
import { ThemeProvider } from '@design/theme';
import { AuthProvider } from '@features/auth';
import { queryClient } from '@shared/api/queryClient';

import { ConnectivityBanner } from './ConnectivityBanner';

// The toast library loads after first paint; toasts are never needed before then.
const Toaster = lazy(async () => ({ default: (await import('@design/feedback/Toast')).Toaster }));

interface AppProvidersProps {
  children: ReactNode;
}

/**
 * Composition root for app-wide providers. Motion comes first because the theme's reveal
 * animation reads the reduced-motion preference. Features never mount providers themselves.
 */
export const AppProviders = ({ children }: AppProvidersProps) => (
  <MotionProvider>
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>{children}</AuthProvider>
      </QueryClientProvider>
      <ConnectivityBanner />
      <Suspense>
        <Toaster />
      </Suspense>
    </ThemeProvider>
  </MotionProvider>
);
