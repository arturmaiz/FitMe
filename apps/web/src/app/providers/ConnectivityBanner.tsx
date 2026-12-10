import { OfflineBanner } from '@design/feedback/OfflineBanner';
import { useOnlineStatus } from '@shared/hooks/useOnlineStatus';
import { t } from '@shared/i18n/t';

/** Connects the browser's online state to the design-system banner. */
export const ConnectivityBanner = () => (
  <OfflineBanner isOnline={useOnlineStatus()} message={t('common.offline')} />
);
