import { Icon } from '@design/icons/Icon';
import { Card } from '@design/primitives/Card';
import { t } from '@shared/i18n/t';

const FEATURES = [
  'nutrition.premium.trends',
  'nutrition.premium.barcode',
  'nutrition.premium.meals',
  'nutrition.premium.training',
  'nutrition.premium.coach',
] as const;

/** What premium nutrition adds, shown to Free users in place of the weekly view. Never a wall. */
export const PremiumNote = () => (
  <Card className="grain flex flex-col gap-3">
    <div className="flex items-center gap-3">
      <span className="bg-surface-2 text-accent flex size-9 items-center justify-center rounded-full">
        <Icon name="lock" size={18} />
      </span>
      <div>
        <h2 className="text-base">{t('nutrition.premium.title')}</h2>
        <p className="text-content-secondary text-sm">{t('nutrition.premium.description')}</p>
      </div>
    </div>
    <ul className="grid gap-2 sm:grid-cols-2">
      {FEATURES.map((key) => (
        <li key={key} className="text-content-secondary flex items-center gap-2 text-sm">
          <Icon name="check" size={16} className="text-accent" />
          {t(key)}
        </li>
      ))}
    </ul>
  </Card>
);
