import { t } from '@shared/i18n/t';

import { ACTIVITIES, COLOR_ROLES, cssVar } from '../../tokens/colors';
import { ShowcaseRow, ShowcaseSection } from './ShowcaseSection';

const TYPE_SCALE = ['display', 'headline', 'title', 'title-sm', 'body', 'caption'] as const;
const TYPE_CLASS: Record<(typeof TYPE_SCALE)[number], string> = {
  display: 'text-display',
  headline: 'text-headline',
  title: 'text-title',
  'title-sm': 'text-title-sm',
  body: 'text-body',
  caption: 'text-caption',
};
const ELEVATIONS = ['shadow-1', 'shadow-2', 'shadow-3', 'shadow-glow'] as const;
const RADII = ['rounded-sm', 'rounded-md', 'rounded-lg', 'rounded-xl', 'rounded-2xl'] as const;

const Swatch = ({ name, color }: { name: string; color: string }) => (
  <div className="flex w-28 flex-col gap-1.5">
    <span className="h-14 rounded-md border border-border/60" style={{ background: color }} />
    <code className="text-caption text-content-muted">{name}</code>
  </div>
);

export const FoundationsSection = () => (
  <ShowcaseSection id="foundations" title={t('showcase.foundations')}>
    <ShowcaseRow label={t('showcase.colorRoles')}>
      {COLOR_ROLES.map((role) => (
        <Swatch key={role} name={role} color={cssVar(role)} />
      ))}
    </ShowcaseRow>
    <ShowcaseRow label={t('showcase.activityHues')}>
      {ACTIVITIES.map((activity) => (
        <Swatch key={activity} name={activity} color={cssVar(`activity-${activity}`)} />
      ))}
    </ShowcaseRow>
    <ShowcaseRow label={t('showcase.typeScale')}>
      <div className="flex flex-col gap-2">
        {TYPE_SCALE.map((step) => (
          <p key={step} className={`${TYPE_CLASS[step]} font-semibold tracking-tight`}>
            {step} · <span className="tabular-nums">1,234.5</span>
          </p>
        ))}
      </div>
    </ShowcaseRow>
    <ShowcaseRow label={t('showcase.elevation')}>
      {ELEVATIONS.map((shadow) => (
        <div
          key={shadow}
          className={`grid size-24 place-items-center rounded-lg bg-surface-2 ${shadow}`}
        >
          <code className="text-caption text-content-muted">{shadow}</code>
        </div>
      ))}
    </ShowcaseRow>
    <ShowcaseRow label={t('showcase.radii')}>
      {RADII.map((radius) => (
        <div key={radius} className={`grid size-24 place-items-center bg-surface-3 ${radius}`}>
          <code className="text-caption text-content-muted">{radius}</code>
        </div>
      ))}
      <div className="glass grain grid h-24 w-48 place-items-center rounded-xl border border-border">
        <code className="text-caption">glass + grain</code>
      </div>
    </ShowcaseRow>
  </ShowcaseSection>
);
