import { useEffect, useState } from 'react';

import { PLAN_JOB_STAGES, type PlanJobStage } from '@hayde/domain';

import { MIN_STAGE_MS } from '../model/plan.constants';

/**
 * Follows the job's real stage, but moves on at most one stage per `MIN_STAGE_MS`. The narrative
 * never runs ahead of the backend; it only refuses to flash past stages that finished instantly.
 */
export const usePacedStage = (actual: PlanJobStage): PlanJobStage => {
  const target = PLAN_JOB_STAGES.indexOf(actual);
  const [shown, setShown] = useState(0);

  useEffect(() => {
    if (shown >= target) return;
    const timer = window.setTimeout(() => {
      setShown((index) => index + 1);
    }, MIN_STAGE_MS);
    return () => {
      window.clearTimeout(timer);
    };
  }, [shown, target]);

  return PLAN_JOB_STAGES[Math.min(shown, target)] ?? 'queued';
};
