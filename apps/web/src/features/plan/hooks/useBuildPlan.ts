import { useNavigate } from 'react-router';

import { pickOption } from '@hayde/domain';

import { toast } from '@design/feedback/Toast';
import { ApiError } from '@shared/api/apiError';
import { t } from '@shared/i18n/t';

import { useStartPlanGeneration } from '../api/plan.queries';
import { PLAN_ERROR_CODES } from '../model/plan.constants';

import type { PlanRequestReason } from '../model/plan.types';

/**
 * Starts a plan build and opens the building screen. A failure to start is explained in a toast,
 * and `build` resolves to false so the caller can choose where to go instead.
 */
export const useBuildPlan = () => {
  const navigate = useNavigate();
  const start = useStartPlanGeneration();

  const build = async (
    reason: PlanRequestReason,
    options: { replace?: boolean } = {},
  ): Promise<boolean> => {
    try {
      const jobId = await start.mutateAsync(reason);
      await navigate(`/plan/building/${jobId}`, { replace: options.replace ?? false });
      return true;
    } catch (error) {
      const code = error instanceof ApiError ? pickOption(PLAN_ERROR_CODES, error.code) : null;
      toast.error(code ? t(`plan.error.${code}`) : t('plan.startFailed'));
      return false;
    }
  };

  return { build, isStarting: start.isPending };
};
