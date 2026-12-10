import { Navigate, Outlet, useLocation } from 'react-router';

import { Spinner } from '@design/feedback/Spinner';
import { useSession } from '@features/auth';
import { t } from '@shared/i18n/t';

export const FullPageSpinner = () => (
  <div className="flex min-h-dvh items-center justify-center">
    <Spinner label={t('common.loading')} />
  </div>
);

/** Renders the app only for signed-in users; everyone else goes to sign-in. */
export const RequireAuth = () => {
  const { session, isLoading } = useSession();
  const location = useLocation();

  if (isLoading) return <FullPageSpinner />;
  if (!session) return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />;
  return <Outlet />;
};

/** Sign-in and sign-up pages are only for signed-out users. */
export const RedirectIfSignedIn = () => {
  const { session, isLoading } = useSession();

  if (isLoading) return <FullPageSpinner />;
  if (session) return <Navigate to="/" replace />;
  return <Outlet />;
};
