import { Icon } from '@design/icons/Icon';
import { t } from '@shared/i18n/t';

/** Safari's Add to Home Screen steps. iOS shows web notifications only for installed apps. */
export const IosInstallSteps = () => (
  <ol className="text-content-secondary flex list-decimal flex-col gap-1.5 pl-5 text-sm">
    <li>
      <span className="inline-flex items-center gap-1">
        {t('install.ios.step1')}
        <Icon name="share" size={16} label={t('install.ios.shareIcon')} />
      </span>
    </li>
    <li>{t('install.ios.step2')}</li>
    <li>{t('install.ios.step3')}</li>
  </ol>
);
