import { useState, useSyncExternalStore } from 'react';

import { Button } from '@design/primitives/Button';
import { Card } from '@design/primitives/Card';
import { t } from '@shared/i18n/t';
import { isIos, isStandalone } from '@shared/lib/pwa/displayMode';
import { installPromptStore, promptInstall } from '@shared/lib/pwa/installPrompt';

import { IosInstallSteps } from '../IosInstallSteps';

/**
 * Offers to install the app: Chromium's own prompt where the browser offers one, the Add to Home
 * Screen steps on iOS. Hidden once the app runs installed, or where neither applies.
 */
export const InstallAppCard = () => {
  const canPrompt = useSyncExternalStore(installPromptStore.subscribe, installPromptStore.get);
  const [isInstalling, setIsInstalling] = useState(false);
  const isIosBrowser = isIos();

  if (isStandalone() || (!canPrompt && !isIosBrowser)) return null;

  return (
    <Card className="flex flex-col gap-3">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">{t('install.title')}</h2>
        <p className="text-content-secondary text-sm">
          {isIosBrowser ? t('install.ios.description') : t('install.description')}
        </p>
      </div>
      {isIosBrowser ? (
        <IosInstallSteps />
      ) : (
        <div>
          <Button
            isLoading={isInstalling}
            onClick={() => {
              setIsInstalling(true);
              void promptInstall().finally(() => {
                setIsInstalling(false);
              });
            }}
          >
            {t('install.action')}
          </Button>
        </div>
      )}
    </Card>
  );
};
