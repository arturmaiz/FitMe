import { PageHeader } from '@design/primitives';
import { ThemeToggle } from '@design/theme';
import { t } from '@shared/i18n/t';

import { AppearanceSettings } from '../../components/AppearanceSettings';

/** Profile and settings. Account, units and notifications join in later phases. */
const ProfilePage = () => (
  <>
    <PageHeader title={t('profile.title')} actions={<ThemeToggle />} />
    <AppearanceSettings />
  </>
);

export default ProfilePage;
