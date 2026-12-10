import { useState } from 'react';

import { PLAN_BLOCK_WEEKS } from '@hayde/domain';

import { EmptyState } from '@design/feedback/EmptyState';
import { ErrorState } from '@design/feedback/ErrorState';
import { SkeletonWeek } from '@design/feedback/SkeletonWeek';
import { Button } from '@design/primitives/Button';
import { ConfirmDialog } from '@design/primitives/ConfirmDialog';
import { PageHeader } from '@design/primitives/PageHeader';
import { StaggerList } from '@design/transitions/StaggerList';
import { errorMessage } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';
import { formatDate } from '@shared/utils/format/date';

import { useActivePlan } from '../../api/plan.queries';
import { PlanStaleBanner } from '../../components/PlanStaleBanner';
import { PlanWeekBanner } from '../../components/PlanWeekBanner';
import { SessionCard } from '../../components/SessionCard';
import { WeekStrip } from '../../components/WeekStrip';
import { WhyThisPlan } from '../../components/WhyThisPlan';
import { useBuildPlan } from '../../hooks/useBuildPlan';
import { todayWeekday } from '../../utils/weekday';

/** The active plan: the week at a glance, each session's exercises and why the plan looks so. */
export const PlanPage = () => {
  const plan = useActivePlan();
  const { build, isStarting } = useBuildPlan();
  const [isConfirming, setIsConfirming] = useState(false);
  const [today] = useState(todayWeekday);

  if (plan.isPending) {
    return (
      <>
        <PageHeader title={t('plan.title')} />
        <SkeletonWeek label={t('common.loading')} />
      </>
    );
  }
  if (plan.error) {
    return (
      <>
        <PageHeader title={t('plan.title')} />
        <ErrorState title={t('common.loadFailed')} description={errorMessage(plan.error)} />
      </>
    );
  }
  if (!plan.data) {
    return (
      <>
        <PageHeader title={t('plan.title')} />
        <EmptyState
          illustration="workouts"
          title={t('plan.empty')}
          description={t('plan.emptyHint')}
          action={
            <Button
              isMagnetic
              isLoading={isStarting}
              onClick={() => {
                void build('manual');
              }}
            >
              {t('plan.build')}
            </Button>
          }
        />
      </>
    );
  }

  const active = plan.data;
  return (
    <>
      <PageHeader
        title={t('plan.title')}
        description={t('plan.description', {
          week: active.week_index,
          weeks: PLAN_BLOCK_WEEKS,
          date: formatDate(active.created_at),
        })}
        action={
          <Button
            variant="secondary"
            onClick={() => {
              setIsConfirming(true);
            }}
          >
            {t('plan.rebuild')}
          </Button>
        }
      />
      <div className="flex flex-col gap-6">
        <PlanStaleBanner plan={active} />
        <PlanWeekBanner plan={active} />
        <WeekStrip sessions={active.sessions} today={today} />
        <StaggerList label={t('plan.week')}>
          {active.sessions.map((session) => (
            <SessionCard
              key={session.id}
              session={session}
              isToday={session.day_of_week === today}
              isInitiallyOpen={session.day_of_week === today}
              hasStartLink
            />
          ))}
        </StaggerList>
        <WhyThisPlan plan={active} />
      </div>
      <ConfirmDialog
        isOpen={isConfirming}
        title={t('plan.rebuildTitle')}
        description={t('plan.rebuildDescription')}
        confirmLabel={t('plan.rebuild')}
        cancelLabel={t('common.cancel')}
        isLoading={isStarting}
        onConfirm={() => {
          void build('manual').finally(() => {
            setIsConfirming(false);
          });
        }}
        onCancel={() => {
          setIsConfirming(false);
        }}
      />
    </>
  );
};
