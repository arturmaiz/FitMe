import { Link, useNavigate, useParams } from 'react-router';

import { useConfetti } from '@design/feedback/Confetti';
import { EmptyState } from '@design/feedback/EmptyState';
import { Skeleton } from '@design/feedback/Skeleton';
import { toast } from '@design/feedback/Toast';
import { Button } from '@design/primitives/Button';
import { Card } from '@design/primitives/Card';
import { PageHeader } from '@design/primitives/PageHeader';
import { SessionCard, useActivePlan } from '@features/plan';
import { t } from '@shared/i18n/t';
import { haptic } from '@shared/utils/haptics';

import { enqueueWorkout } from '../../api/outbox.api';
import { WorkoutRunner } from '../../components/WorkoutRunner';
import { useActiveWorkout } from '../../hooks/useActiveWorkout';
import { startWorkout, toWorkoutLog } from '../../utils/activeWorkout';

import type { FinishDetails } from '../../model/activeWorkout.schema';

const linkClass = 'text-accent text-sm font-medium underline-offset-2 hover:underline';

/**
 * `/train/:sessionId`: a planned session in guided mode. A workout in progress resumes from
 * storage, even if the plan changed since; otherwise the session is previewed and started.
 */
export const GuidedWorkoutPage = () => {
  const { sessionId = '' } = useParams();
  const navigate = useNavigate();
  const plan = useActivePlan();
  const { workout, userId, update, replace } = useActiveWorkout();
  const confetti = useConfetti();

  if (workout?.planSessionId === sessionId) {
    const finish = (details: FinishDetails) => {
      enqueueWorkout(workout.id, workout.userId, toWorkoutLog(workout, details, Date.now()));
      replace(null);
      haptic('success');
      void confetti('celebrate');
      toast.success(t(navigator.onLine ? 'guided.saved' : 'guided.savedOffline'));
      void navigate('/');
    };
    return (
      <WorkoutRunner
        workout={workout}
        update={update}
        onFinish={finish}
        onDiscard={() => {
          replace(null);
          void navigate('/');
        }}
      />
    );
  }

  if (plan.isPending) return <Skeleton className="h-64 w-full rounded-2xl" />;

  const session = plan.data?.sessions.find((candidate) => candidate.id === sessionId);
  if (!session || session.items.length === 0) {
    return (
      <EmptyState
        title={t('guided.notFound')}
        description={t('guided.notFoundHint')}
        action={
          <Link to="/plan" className={linkClass}>
            {t('today.viewPlan')}
          </Link>
        }
      />
    );
  }

  const start = () => {
    if (!userId) return;
    haptic('tap');
    replace(startWorkout(session, userId, new Date()));
  };

  return (
    <>
      <PageHeader title={session.title} description={t('guided.description')} />
      <div className="flex flex-col gap-4">
        {workout && (
          <Card className="flex flex-col gap-2">
            <p className="font-medium">{t('guided.otherInProgress', { title: workout.title })}</p>
            <p className="text-content-secondary text-sm">{t('guided.otherInProgressHint')}</p>
            <Link to={`/train/${workout.planSessionId}`} className={linkClass}>
              {t('guided.resume')}
            </Link>
          </Card>
        )}
        <SessionCard session={session} isInitiallyOpen />
        <Button size="lg" onClick={start} disabled={!userId}>
          {t(workout ? 'guided.startInstead' : 'guided.start')}
        </Button>
      </div>
    </>
  );
};
