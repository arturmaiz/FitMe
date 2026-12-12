import { ErrorState } from '@design/feedback/ErrorState';
import { SkeletonCardList } from '@design/feedback/SkeletonCardList';
import { Card } from '@design/primitives/Card';
import { PageHeader } from '@design/primitives/PageHeader';
import { NotificationsCard } from '@features/notifications';
import { NutritionSettingsCard } from '@features/nutrition';
import { AppearanceCard } from '@features/settings';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';

import { useProfile } from '../../api/profile.queries';
import { HealthConsentCard } from '../../components/HealthConsentCard';
import { MoreLinks } from '../../components/MoreLinks';
import { ProfileForm } from '../../components/ProfileForm';

export const ProfilePage = () => {
  const { data: profile, isPending, error } = useProfile();

  return (
    <>
      <PageHeader title={t('profile.title')} description={t('profile.description')} />
      {isPending && <SkeletonCardList label={t('common.loading')} />}
      {error && <ErrorState title={t('common.loadFailed')} description={errorMessage(error)} />}
      {profile && (
        <div className="flex flex-col gap-6">
          <Card>
            <ProfileForm profile={profile} />
          </Card>
          <HealthConsentCard profile={profile} />
          <NutritionSettingsCard />
          <NotificationsCard />
          <AppearanceCard />
          <MoreLinks />
        </div>
      )}
    </>
  );
};
