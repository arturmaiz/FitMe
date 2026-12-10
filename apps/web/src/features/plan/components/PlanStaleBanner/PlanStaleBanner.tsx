import { useMemo } from 'react';

import { Icon } from '@design/icons/Icon';
import { Button } from '@design/primitives/Button';
import { useGoals } from '@features/goals';
import { useSafetyContext } from '@features/library';
import { t } from '@shared/i18n/t';

import { useBuildPlan } from '../../hooks/useBuildPlan';
import { countNowBlocked } from '../../utils/planStaleness';

import type { ActivePlan } from '../../model/plan.types';

/**
 * Warns when the plan no longer matches the user: an exercise their current injuries block (the
 * same safety engine that built it), or a different active goal. Offers a rebuild.
 */
export const PlanStaleBanner = ({ plan }: { plan: ActivePlan }) => {
  const { safety, isPending } = useSafetyContext();
  const goals = useGoals();
  const { build, isStarting } = useBuildPlan();

  const blocked = useMemo(() => countNowBlocked(plan, safety), [plan, safety]);
  const activeGoalId = goals.data?.find((goal) => goal.is_active)?.id;
  const isGoalChanged = activeGoalId !== undefined && activeGoalId !== plan.goal_id;
  if (isPending || (blocked === 0 && !isGoalChanged)) return null;

  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[oklch(from_var(--color-warning)_l_c_h/0.4)] bg-[oklch(from_var(--color-warning)_l_c_h/0.08)] p-4"
    >
      <p className="flex items-start gap-2 text-sm">
        <Icon name="alert" size={18} className="mt-0.5 shrink-0 text-(--color-warning)" />
        {blocked > 0 ? t('plan.stale.injuries', { n: blocked }) : t('plan.stale.goal')}
      </p>
      <Button
        size="sm"
        isLoading={isStarting}
        onClick={() => {
          void build(blocked > 0 ? 'injury_change' : 'goal_change');
        }}
      >
        {t('plan.rebuild')}
      </Button>
    </div>
  );
};
