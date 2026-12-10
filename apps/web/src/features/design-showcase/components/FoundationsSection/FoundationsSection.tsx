import { Card } from '@design/primitives/Card';
import { ACTIVITY_HUES, activityColor, type ActivityHue } from '@design/tokens';
import { t } from '@shared/i18n/t';

import { ShowcaseSection } from '../ShowcaseSection';
import { Swatch } from './components/Swatch';

const ROLES = [
  'surface-0',
  'surface-1',
  'surface-2',
  'surface-3',
  'border',
  'content-primary',
  'content-secondary',
  'content-muted',
  'accent',
  'success',
  'warning',
  'danger',
] as const;

const TYPE_SCALE = [
  ['text-display', 'display'],
  ['text-3xl', '3xl'],
  ['text-2xl', '2xl'],
  ['text-xl', 'xl'],
  ['text-lg', 'lg'],
  ['text-base', 'base'],
  ['text-sm', 'sm'],
  ['text-xs', 'xs'],
] as const;

export const FoundationsSection = () => (
  <ShowcaseSection
    id="foundations"
    title={t('showcase.foundations.title')}
    description={t('showcase.foundations.description')}
  >
    <Card className="flex flex-col gap-6">
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {ROLES.map((role) => (
          <Swatch key={role} name={role} color={`var(--color-${role})`} />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        {(Object.keys(ACTIVITY_HUES) as ActivityHue[]).map((activity) => (
          <Swatch key={activity} name={activity} color={activityColor(activity)} />
        ))}
      </div>
      <div className="flex flex-col gap-2">
        {TYPE_SCALE.map(([className, name]) => (
          <p key={name} className={`${className} truncate font-semibold tracking-tight`}>
            <span className="text-content-muted mr-3 font-mono text-xs font-normal">{name}</span>
            {t('showcase.foundations.sample')}
          </p>
        ))}
        <p className="tabular text-2xl font-semibold">1 234 567 890</p>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {(['shadow-1', 'shadow-2', 'shadow-3'] as const).map((shadow) => (
          <div
            key={shadow}
            className={`bg-surface-1 ${shadow} flex h-20 items-center justify-center rounded-2xl`}
          >
            <code className="text-content-secondary font-mono text-xs">{shadow}</code>
          </div>
        ))}
      </div>
      <div className="grain from-accent/45 via-activity-running/25 to-activity-yoga/35 flex h-28 items-end rounded-2xl bg-linear-to-br p-4">
        <p className="font-semibold">{t('showcase.foundations.hero')}</p>
      </div>
    </Card>
  </ShowcaseSection>
);
