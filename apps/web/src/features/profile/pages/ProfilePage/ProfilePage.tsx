import { Spinner } from '@design/feedback/Spinner';
import { StateMessage } from '@design/feedback/StateMessage';
import { Card } from '@design/primitives/Card';
import { PageHeader } from '@design/primitives/PageHeader';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';

import { useProfile } from '../../api/profile.queries';
import { HealthConsentCard } from '../../components/HealthConsentCard';
import { ProfileForm } from '../../components/ProfileForm';

export const ProfilePage = () => {
  const { data: profile, isPending, error } = useProfile();

  return (
    <>
      <PageHeader title={t('profile.title')} description={t('profile.description')} />
      {isPending && <Spinner label={t('common.loading')} />}
      {error && (
        <StateMessage
          tone="danger"
          title={t('common.loadFailed')}
          description={errorMessage(error)}
        />
      )}
      {profile && (
        <div className="flex flex-col gap-6">
          <Card>
            <ProfileForm profile={profile} />
          </Card>
          <HealthConsentCard profile={profile} />
        </div>
      )}
    </>
  );
};
