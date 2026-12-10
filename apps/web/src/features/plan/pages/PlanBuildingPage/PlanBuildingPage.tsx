import { useEffect, useMemo } from 'react';
import { Link, useNavigate, useParams } from 'react-router';

import { pickOption, PLAN_JOB_STAGES } from '@hayde/domain';

import { ErrorState } from '@design/feedback/ErrorState';
import { type GenerationStage, PlanGenerationLoader } from '@design/loaders/PlanGenerationLoader';
import { Button } from '@design/primitives/Button';
import { useHealthConditions } from '@features/injuries';
import { formatRegions } from '@shared/i18n/formatRegions';
import { t } from '@shared/i18n/t';

import { usePlanJob } from '../../api/plan.queries';
import { useBuildPlan } from '../../hooks/useBuildPlan';
import { usePacedStage } from '../../hooks/usePacedStage';
import { LOADER_STAGES, PLAN_ERROR_CODES } from '../../model/plan.constants';

/**
 * Follows a generation job: the narrative loader ticks through the stages the backend reports,
 * then the plan page opens and its session cards stagger in.
 */
export const PlanBuildingPage = () => {
  const { jobId = '' } = useParams();
  const navigate = useNavigate();
  const job = usePlanJob(jobId);
  const conditions = useHealthConditions();
  const { build, isStarting } = useBuildPlan();
  const stage = pickOption(PLAN_JOB_STAGES, job.data?.stage) ?? 'queued';
  const shown = usePacedStage(job.data?.status === 'done' ? 'done' : stage);

  const stages = useMemo<GenerationStage[]>(() => {
    const regions = [
      ...new Set(
        (conditions.data ?? []).filter((item) => item.is_active).map((item) => item.body_region),
      ),
    ];
    return LOADER_STAGES.map((stage) => ({
      id: stage,
      label:
        stage === 'protecting'
          ? regions.length > 0
            ? t('plan.stage.protecting', { regions: formatRegions(regions) })
            : t('plan.stage.screening')
          : t(`plan.stage.${stage}`),
    }));
  }, [conditions.data]);

  useEffect(() => {
    if (shown === 'done') void navigate('/plan', { replace: true });
  }, [shown, navigate]);

  if (job.error || job.data?.status === 'failed') {
    const code = pickOption(PLAN_ERROR_CODES, job.data?.error) ?? 'generation_failed';
    return (
      <div className="mx-auto flex max-w-md flex-col gap-4 pt-10">
        <ErrorState
          title={t('plan.failed')}
          description={t(`plan.error.${code}`)}
          action={
            code === 'no_goal' ? (
              <Link
                to="/goals"
                className="text-accent font-medium underline-offset-2 hover:underline"
              >
                {t('plan.setGoal')}
              </Link>
            ) : code === 'rate_limited' ? null : (
              <Button
                isLoading={isStarting}
                onClick={() => {
                  void build('manual', { replace: true });
                }}
              >
                {t('plan.retry')}
              </Button>
            )
          }
        />
      </div>
    );
  }

  return (
    <div className="flex min-h-[60dvh] items-center justify-center py-10">
      <PlanGenerationLoader
        title={shown === 'done' ? t('plan.ready') : t('plan.building.title')}
        stages={stages}
        currentStageId={shown === 'queued' ? 'analyzing' : shown}
      />
    </div>
  );
};
