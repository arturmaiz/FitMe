import { Icon } from '@design/icons/Icon';
import { Card } from '@design/primitives/Card';
import { t } from '@shared/i18n/t';

import type { ActivePlan } from '../../model/plan.types';

/** "Why this plan": the stored rationale, who designed it, and the conservative-mode note. */
export const WhyThisPlan = ({ plan }: { plan: ActivePlan }) => (
  <Card className="flex flex-col gap-2">
    <h2 className="flex items-center gap-2 font-semibold">
      <Icon name="sparkle" size={18} className="text-accent" />
      {t('plan.why')}
    </h2>
    <p className="text-content-secondary text-sm whitespace-pre-line">{plan.rationale}</p>
    <p className="text-content-muted text-xs">
      {t(plan.source === 'ai' ? 'plan.sourceAi' : 'plan.sourceRules')}
    </p>
    {plan.is_conservative && (
      <p className="text-warning flex items-start gap-1.5 text-xs">
        <Icon name="info" size={14} className="mt-0.5 shrink-0" />
        {t('plan.conservative')}
      </p>
    )}
  </Card>
);
