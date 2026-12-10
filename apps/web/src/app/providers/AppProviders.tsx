import type { ReactNode } from 'react';

interface AppProvidersProps {
  children: ReactNode;
}

/**
 * Composition root for app-wide providers. Query, Auth, Theme, Motion and Toast providers are
 * added here as their phases land; features never mount providers themselves.
 */
export const AppProviders = ({ children }: AppProvidersProps) => <>{children}</>;
