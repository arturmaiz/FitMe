import { Link } from 'react-router';

import { toast } from '@design/feedback/Toast';
import { Icon } from '@design/icons/Icon';
import { Card } from '@design/primitives/Card';
import { Toggle } from '@design/primitives/Toggle';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';

import { useNutritionSettings, useSaveNutritionSettings } from '../../api/nutrition.queries';

/** The nutrition switch on the profile page; targets are edited on the Nutrition page. */
export const NutritionSettingsCard = () => {
  const settings = useNutritionSettings();
  const save = useSaveNutritionSettings();
  const isEnabled = settings.data?.is_enabled ?? false;
  const onError = (error: unknown) => {
    toast.error(errorMessage(error));
  };

  return (
    <Card className="flex flex-col gap-3">
      <h2 className="text-lg">{t('nutrition.title')}</h2>
      <Toggle
        id="profile-nutrition"
        label={t('nutrition.track')}
        description={t('nutrition.trackHint')}
        isChecked={isEnabled}
        isDisabled={settings.isPending}
        onChange={(isChecked) => {
          save.mutate({ is_enabled: isChecked }, { onError });
        }}
      />
      {isEnabled && (
        <>
          <Toggle
            id="profile-nutrition-hide"
            label={t('nutrition.hideNumbers')}
            description={t('nutrition.hideNumbersHint')}
            isChecked={settings.data?.hide_numbers ?? false}
            onChange={(isChecked) => {
              save.mutate({ hide_numbers: isChecked }, { onError });
            }}
          />
          <Link
            to="/nutrition"
            className="text-accent inline-flex min-h-11 items-center gap-1 self-start text-sm font-semibold"
          >
            {t('nutrition.openTargets')}
            <Icon name="chevronRight" size={16} />
          </Link>
        </>
      )}
    </Card>
  );
};
