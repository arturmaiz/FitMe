import { Navigate, Outlet } from 'react-router';

import { useProfile } from '@features/profile';

import { FullPageSpinner } from './RequireAuth';

/**
 * Sends users who have not finished onboarding to the wizard. If the profile cannot be loaded the
 * app still renders, and each page shows its own error state.
 */
export const RequireOnboarding = () => {
  const profile = useProfile();

  if (profile.isPending) return <FullPageSpinner />;
  if (profile.data && !profile.data.onboarding_completed_at) {
    return <Navigate to="/onboarding" replace />;
  }
  return <Outlet />;
};
