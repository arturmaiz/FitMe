import { Icon } from '@design/icons/Icon';
import { t } from '@shared/i18n/t';

/** Targets are estimates for healthy adults, not medical or dietetic advice. */
export const NutritionDisclaimer = () => (
  <p className="text-content-muted flex max-w-prose gap-2 text-xs leading-relaxed">
    <Icon name="info" size={16} className="mt-0.5" />
    {t('nutrition.disclaimer')}
  </p>
);
