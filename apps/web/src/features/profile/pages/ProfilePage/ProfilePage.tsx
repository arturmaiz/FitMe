import { useState } from 'react';

import { ErrorState } from '@design/feedback/ErrorState';
import { SkeletonCardList } from '@design/feedback/SkeletonCardList';
import { Card } from '@design/primitives/Card';
import { PageHeader } from '@design/primitives/PageHeader';
import { Tabs } from '@design/primitives/Tabs';
import { NotificationsCard } from '@features/notifications';
import { NutritionSettingsCard } from '@features/nutrition';
import { AppearanceCard } from '@features/settings';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';

import { useProfile } from '../../api/profile.queries';
import { HealthConsentCard } from '../../components/HealthConsentCard';
import { ProfileForm } from '../../components/ProfileForm';

export const ProfilePage = () => {
  const [section, setSection] = useState<'details' | 'settings'>('details');
  const { data: profile, isPending, error } = useProfile();

  return (
    <>
      <PageHeader title={t('profile.title')} description={t('profile.description')} />
      {isPending && <SkeletonCardList label={t('common.loading')} />}
      {error && <ErrorState title={t('common.loadFailed')} description={errorMessage(error)} />}
      {profile && (
        <div className="flex flex-col gap-6">
          <Tabs
            label={t('profile.title')}
            items={[
              { value: 'details', label: t('profile.details') },
              { value: 'settings', label: t('profile.settings') },
            ]}
            value={section}
            onValueChange={setSection}
            className="sm:max-w-md"
          />
          <div hidden={section !== 'details'} className="flex flex-col gap-5">
            <Card>
              <ProfileForm profile={profile} />
            </Card>
            <HealthConsentCard profile={profile} />
          </div>
          <div hidden={section !== 'settings'} className="flex flex-col gap-5">
            <AppearanceCard />
            <NutritionSettingsCard />
            <NotificationsCard />
          </div>
        </div>
      )}
    </>
  );
};
