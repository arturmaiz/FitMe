import { PLAN_JOB_STAGES, type PlanJobStage } from '@hayde/domain';

/** Stages the loader narrates; 'queued' and 'done' are the ends of the line, not steps. */
export const LOADER_STAGES = PLAN_JOB_STAGES.filter(
  (stage): stage is Exclude<PlanJobStage, 'queued' | 'done'> =>
    stage !== 'queued' && stage !== 'done',
);

/** Each stage stays on screen at least this long, so a fast rule-based build still reads. */
export const MIN_STAGE_MS = 650;

/** Error codes `generate-plan` reports, each with its own explanation. */
export const PLAN_ERROR_CODES = ['no_goal', 'rate_limited', 'generation_failed'] as const;
export type PlanErrorCode = (typeof PLAN_ERROR_CODES)[number];
