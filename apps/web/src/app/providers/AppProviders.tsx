import { QueryClientProvider } from '@tanstack/react-query';
import { type ReactNode } from 'react';

import { AuthProvider } from '@features/auth';
import { queryClient } from '@shared/api/queryClient';

interface AppProvidersProps {
  children: ReactNode;
}

/**
 * Composition root for app-wide providers. Theme, Motion and Toast providers are added here as
 * their phases land; features never mount providers themselves.
 */
export const AppProviders = ({ children }: AppProvidersProps) => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>{children}</AuthProvider>
  </QueryClientProvider>
);
