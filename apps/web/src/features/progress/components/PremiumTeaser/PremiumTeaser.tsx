import { Icon } from '@design/icons/Icon';
import { Card } from '@design/primitives/Card';
import { t } from '@shared/i18n/t';

const FEATURES = [
  'progress.premium.strength',
  'progress.premium.prs',
  'progress.premium.running',
  'progress.premium.muscles',
] as const;

/** What advanced analytics add, shown to Free users in place of those charts. Never a wall. */
export const PremiumTeaser = () => (
  <Card className="grain flex flex-col gap-3">
    <div className="flex items-center gap-2">
      <span className="bg-surface-2 text-accent flex size-9 items-center justify-center rounded-full">
        <Icon name="lock" size={18} />
      </span>
      <div>
        <h3 className="font-semibold">{t('progress.premium.title')}</h3>
        <p className="text-content-secondary text-sm">{t('progress.premium.description')}</p>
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
