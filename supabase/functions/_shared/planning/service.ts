import {
  ACTIVITIES,
  AI_PLANS_PER_MONTH,
  buildAllowlist,
  buildSafetyContext,
  EQUIPMENT,
  EXPERIENCE_LEVELS,
  fallbackPlanner,
  finalizePlan,
  hasFeature,
  isTier,
  maxRpeFor,
  PAIN_LOOKBACK_DAYS,
  painfulPatterns,
  pickOption,
  PLAN_JOBS_PER_DAY,
  type PlanDraft,
  type PlanJobReason,
  type PlannerInput,
  type PlanRules,
  PRIMARY_GOALS,
  sessionsPerWeek,
  validatePlan,
} from '@hayde/domain';

import { HttpError } from '../http/errors.ts';
import { logger } from '../logging/logger.ts';

import type { PlanDesigner } from './aiDesigner.ts';
import type { PromptContext } from './prompt.ts';
import type { PlanRepository } from './repository.ts';

const DAY_MS = 86_400_000;
/** A job younger than this that is still running is reused instead of starting another. */
const RUNNING_JOB_WINDOW_MS = 3 * 60_000;
/** Past this point there is no time for an AI retry before the function's wall-clock limit. */
const AI_RETRY_DEADLINE_MS = 70_000;

export interface PlanServiceDeps {
  repository: PlanRepository;
  /** Null when no Anthropic key is configured. */
  designer: PlanDesigner | null;
  now: () => Date;
}

export class PlanJobError extends Error {}

/**
 * Loads what the planner needs. Missing pieces fail the job with a code the client can show. The
 * coach uses it too, to re-check plan changes against the same allowlist.
 */
export const loadPlannerInput = async ({
  repository,
  now,
}: Pick<PlanServiceDeps, 'repository' | 'now'>) => {
  const painSince = new Date(now().getTime() - PAIN_LOOKBACK_DAYS * DAY_MS);
  const [profile, conditions, goal, tier, planCount, painfulSets] = await Promise.all([
    repository.getProfile(),
    repository.getActiveConditions(),
    repository.getActiveGoal(),
    repository.getTier(),
    repository.countPlans(),
    repository.getPainfulSets(painSince),
  ]);
  const primaryGoal = pickOption(PRIMARY_GOALS, goal?.primary_goal);
  if (!goal || !primaryGoal) throw new PlanJobError('no_goal');

  const input: PlannerInput = {
    goal: primaryGoal,
    daysPerWeek: goal.days_per_week,
    minutesPerSession: goal.minutes_per_session,
    equipment: goal.equipment.flatMap((item) => pickOption(EQUIPMENT, item) ?? []),
    activities: goal.preferred_activities.flatMap((item) => pickOption(ACTIVITIES, item) ?? []),
    experience: pickOption(EXPERIENCE_LEVELS, profile.experience_level) ?? 'beginner',
    tier: isTier(tier) ? tier : 'free',
    safety: buildSafetyContext(conditions, profile.parq_answers),
    variant: planCount,
    avoidPatterns: painfulPatterns(painfulSets),
  };
  const notes = conditions.flatMap((condition) => (condition.notes ? [condition.notes] : []));
  return { input, notes };
};

/** Claude designs the plan, with one retry on validation errors. Null means use the rules. */
const designWithAi = async (
  deps: PlanServiceDeps,
  designer: PlanDesigner,
  context: PromptContext,
  rules: PlanRules,
): Promise<PlanDraft | null> => {
  const started = deps.now().getTime();
  let errors: string[] | undefined;
  for (const isRetry of [false, true]) {
    if (isRetry && deps.now().getTime() - started > AI_RETRY_DEADLINE_MS) return null;
    const attempt = await designer.design(context, errors);
    await deps.repository.logAiRequest(attempt, isRetry);
    if (!attempt.hasReply) return null;
    const result =
      attempt.outcome === 'ok'
        ? validatePlan(attempt.draft, rules)
        : {
            ok: false as const,
            errors: ['The reply was not a complete plan matching the schema.'],
          };
    if (result.ok) return result.plan;
    errors = result.errors;
    logger.warn('generate_plan.ai_invalid', { isRetry, errorCount: errors.length });
  }
  return null;
};

export const createPlanService = (deps: PlanServiceDeps) => ({
  /** Creates a job, or returns the one already running so a double tap starts nothing new. */
  start: async (reason: PlanJobReason): Promise<{ jobId: string; isNew: boolean }> => {
    const now = deps.now().getTime();
    const running = await deps.repository.findRunningJob(new Date(now - RUNNING_JOB_WINDOW_MS));
    if (running) return { jobId: running, isNew: false };
    const recent = await deps.repository.countJobsSince(new Date(now - DAY_MS));
    if (recent >= PLAN_JOBS_PER_DAY) throw new HttpError(429, 'rate_limited');
    return { jobId: await deps.repository.createJob(reason), isNew: true };
  },

  /**
   * Runs the job to the end, reporting each stage. Never throws: failures mark the job failed.
   * Resolves true when a plan was saved.
   */
  run: async (jobId: string): Promise<boolean> => {
    const { repository } = deps;
    try {
      await repository.setStage(jobId, 'analyzing');
      const { input, notes } = await loadPlannerInput(deps);

      await repository.setStage(jobId, 'protecting');
      const allowlist = buildAllowlist(input);
      const rules: PlanRules = {
        allowedIds: allowlist.allowedIds,
        sessionCount: sessionsPerWeek(input.daysPerWeek),
        minutesPerSession: input.minutesPerSession,
        maxRpe: maxRpeFor(input.experience, input.safety.isConservative),
      };

      await repository.setStage(jobId, 'selecting');
      let draft: PlanDraft | null = null;
      if (deps.designer && hasFeature(input.tier, 'ai_plans')) {
        const used = await repository.countAiRequestsSince(
          new Date(deps.now().getTime() - 30 * DAY_MS),
        );
        if (used < AI_PLANS_PER_MONTH) {
          const context = {
            input,
            allowlist,
            sessionCount: rules.sessionCount,
            maxRpe: rules.maxRpe,
            conditionNotes: notes,
          };
          draft = await designWithAi(deps, deps.designer, context, rules);
        }
      }
      const source = draft ? 'ai' : 'rules';

      await repository.setStage(jobId, 'balancing');
      if (!draft) {
        const validation = validatePlan(fallbackPlanner(input, allowlist), rules);
        if (!validation.ok) {
          logger.error('generate_plan.rules_invalid', { errors: validation.errors });
          throw new PlanJobError('generation_failed');
        }
        draft = validation.plan;
      }
      const plan = finalizePlan(draft, source, input.safety);

      await repository.setStage(jobId, 'saving');
      await repository.savePlan(jobId, plan);
      logger.info('generate_plan.done', { jobId, source, sessions: plan.sessions.length });
      return true;
    } catch (error) {
      const code = error instanceof PlanJobError ? error.message : 'generation_failed';
      logger.error('generate_plan.failed', { jobId, code, error });
      await repository.failJob(jobId, code).catch((failError: unknown) => {
        logger.error('generate_plan.fail_job_failed', { jobId, error: failError });
      });
      return false;
    }
  },
});
