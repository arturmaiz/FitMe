import { DELOAD_WEEK } from '@hayde/domain';

import { Icon, type IconName } from '@design/icons/Icon';
import { t } from '@shared/i18n/t';

import type { ActivePlan } from '../../model/plan.types';

interface Message {
  icon: IconName;
  text: string;
}

const describeWeek = (plan: ActivePlan): Message | null => {
  const { adaptation } = plan;
  if (plan.week_index === DELOAD_WEEK) {
    return { icon: 'moon', text: t('plan.adapt.deload') };
  }
  if (!adaptation) return null;
  const parts = [
    adaptation.progressed > 0 ? t('plan.adapt.progressed', { n: adaptation.progressed }) : null,
    adaptation.eased > 0 ? t('plan.adapt.eased', { n: adaptation.eased }) : null,
  ].filter((part): part is string => part !== null);
  return {
    icon: 'sparkle',
    text:
      parts.length > 0
        ? t('plan.adapt.summary', { week: plan.week_index, changes: parts.join(' · ') })
        : t('plan.adapt.held', { week: plan.week_index }),
  };
};

/** What this week's automatic update did: progress, easing after pain, or the deload. */
export const PlanWeekBanner = ({ plan }: { plan: ActivePlan }) => {
  const message = describeWeek(plan);
  if (!message) return null;
  return (
    <p className="bg-surface-1 text-content-secondary flex items-start gap-2 rounded-2xl p-4 text-sm">
      <Icon name={message.icon} size={18} className="text-accent mt-0.5 shrink-0" />
      {message.text}
    </p>
  );
};
