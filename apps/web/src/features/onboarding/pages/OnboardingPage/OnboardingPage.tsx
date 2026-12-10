import { Navigate } from 'react-router';

import { ErrorState } from '@design/feedback/ErrorState';
import { Spinner } from '@design/feedback/Spinner';
import { useProfile } from '@features/profile';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';

import { OnboardingWizard } from '../../components/OnboardingWizard';

export const OnboardingPage = () => {
  const profile = useProfile();

  if (profile.isPending) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner label={t('common.loading')} />
      </div>
    );
  }
  if (profile.isError) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <ErrorState title={t('common.loadFailed')} description={errorMessage(profile.error)} />
      </div>
    );
  }
  if (profile.data.onboarding_completed_at) return <Navigate to="/" replace />;
  return <OnboardingWizard profile={profile.data} />;
};
