import { Toggle } from '@design/primitives/Toggle';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';
import { isIos, isStandalone } from '@shared/lib/pwa/displayMode';

import { usePushDevice } from '../../../../hooks/usePushDevice';
import { IosInstallSteps } from '../../../IosInstallSteps';

const pushErrorMessage = (error: unknown): string => {
  if (error instanceof Error && error.message === 'push_permission_denied') {
    return t('notifications.device.denied');
  }
  return errorMessage(error);
};

/** Turns push on or off for this browser, or explains why it can't be. */
export const DeviceSection = () => {
  const push = usePushDevice();

  if (!push.isConfigured) {
    return <p className="text-content-muted text-sm">{t('notifications.device.notConfigured')}</p>;
  }
  if (!push.isSupported && isIos() && !isStandalone()) {
    return (
      <div className="flex flex-col gap-2">
        <p className="text-content-secondary text-sm">{t('notifications.device.iosInstall')}</p>
        <IosInstallSteps />
      </div>
    );
  }
  if (!push.isSupported) {
    return <p className="text-content-muted text-sm">{t('notifications.device.unsupported')}</p>;
  }

  const error = push.enable.error ?? push.disable.error;
  const isBusy = push.isPending || push.enable.isPending || push.disable.isPending;
  return (
    <div className="flex flex-col gap-2">
      <Toggle
        id="push-device"
        label={t('notifications.device.label')}
        description={t('notifications.device.hint')}
        isChecked={push.isEnabled}
        isDisabled={isBusy || (push.permission === 'denied' && !push.isEnabled)}
        onChange={(isChecked) => {
          if (isChecked) push.enable.mutate();
          else push.disable.mutate();
        }}
      />
      {push.permission === 'denied' && !error && (
        <p className="text-content-muted text-xs">{t('notifications.device.denied')}</p>
      )}
      {error && (
        <p role="alert" className="text-danger text-sm">
          {pushErrorMessage(error)}
        </p>
      )}
    </div>
  );
};
