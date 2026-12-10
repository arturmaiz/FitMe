import { adaptWeek, hasFeature, isTier, PLAN_BLOCK_WEEKS } from '@hayde/domain';

import { logger } from '../_shared/logging/logger.ts';

import type { AdaptRepository, DuePlan } from './repository.ts';

/** Plans read per run; whatever is left is picked up by the next run. */
const BATCH_SIZE = 100;
/** No new plan is started after this, so the run ends well inside the function's time limit. */
const RUN_BUDGET_MS = 60_000;
/**
 * An AI block renewal can take over a minute with its retry, so a run starts at most one, and
 * only early. Others wait for the next run (they stay due), and nothing is skipped for good.
 */
const AI_RENEWALS_PER_RUN = 1;
const AI_RENEWAL_START_MS = 15_000;

/** Builds the user's next block; resolves true when a new plan was saved. */
export type RenewPlan = (userId: string, allowAi: boolean) => Promise<boolean>;

export interface AdaptServiceDeps {
  repository: AdaptRepository;
  renewPlan: RenewPlan;
  now: () => Date;
}

export interface AdaptRunSummary {
  due: number;
  adapted: number;
  renewed: number;
  deferred: number;
  failed: number;
}

type Outcome = 'adapted' | 'renewed' | 'deferred';

export const createAdaptService = ({ repository, renewPlan, now }: AdaptServiceDeps) => {
  const started = now().getTime();
  const elapsed = () => now().getTime() - started;
  let aiRenewals = 0;

  /** Weeks 1–3 end in a progression or a deload; week 4 ends the block. */
  const adaptOne = async (plan: DuePlan): Promise<Outcome> => {
    if (plan.week_index >= PLAN_BLOCK_WEEKS) {
      // Only users who trained during the block get an AI block; the rest get the rules.
      const [isActive, tier] = await Promise.all([
        repository.hasWorkoutSince(plan.user_id, plan.block_start),
        repository.getTier(plan.user_id),
      ]);
      const allowAi = isActive && isTier(tier) && hasFeature(tier, 'ai_plans');
      if (allowAi && (aiRenewals >= AI_RENEWALS_PER_RUN || elapsed() > AI_RENEWAL_START_MS)) {
        return 'deferred';
      }
      if (allowAi) aiRenewals += 1;
      if (!(await renewPlan(plan.user_id, allowAi))) throw new Error('renewal_failed');
      return 'renewed';
    }

    const [items, logs] = await Promise.all([
      repository.getPlanItems(plan.plan_id, plan.user_id),
      repository.getWeekLogs(plan.user_id, plan.week_from, plan.week_to),
    ]);
    const result = adaptWeek({
      currentWeek: plan.week_index,
      isConservative: plan.is_conservative,
      items,
      logs,
    });
    if (result.kind === 'renew') throw new Error('unexpected_renewal');
    await repository.applyWeek(
      plan.plan_id,
      plan.week_index,
      result.kind,
      result.items,
      result.summary,
    );
    return 'adapted';
  };

  return {
    /** Adapts due plans one by one. A failing plan backs off; it never stops the others. */
    runBatch: async (): Promise<AdaptRunSummary> => {
      const due = await repository.listDuePlans(BATCH_SIZE);
      const summary: AdaptRunSummary = {
        due: due.length,
        adapted: 0,
        renewed: 0,
        deferred: 0,
        failed: 0,
      };
      for (const plan of due) {
        if (elapsed() > RUN_BUDGET_MS) {
          summary.deferred += 1;
          continue;
        }
        try {
          summary[await adaptOne(plan)] += 1;
        } catch (error) {
          summary.failed += 1;
          logger.error('adapt_plans.plan_failed', {
            planId: plan.plan_id,
            week: plan.week_index,
            error,
          });
          await repository.recordFailure(plan.plan_id).catch((recordError: unknown) => {
            logger.error('adapt_plans.record_failure_failed', {
              planId: plan.plan_id,
              error: recordError,
            });
          });
        }
      }
      logger.info('adapt_plans.done', { ...summary, elapsedMs: elapsed() });
      return summary;
    },
  };
};
