import { createClaudeClient } from '../_shared/ai/claudeClient.ts';
import { requireCronSecret } from '../_shared/auth/requireCronSecret.ts';
import { env } from '../_shared/config/env.ts';
import { createAdminClient } from '../_shared/db/adminClient.ts';
import { json } from '../_shared/http/responses.ts';
import { createPlanDesigner } from '../_shared/planning/aiDesigner.ts';
import { createPlanRepository } from '../_shared/planning/repository.ts';
import { createPlanService } from '../_shared/planning/service.ts';
import { createAdaptRepository } from './repository.ts';
import { createAdaptService, type RenewPlan } from './service.ts';

/**
 * POST /adapt-plans, called by pg_cron with the cron secret. Adapts every plan whose week has
 * ended, within the run's time budget, and answers with what it did.
 */
export const handler = async (
  request: Request,
  cors: Record<string, string>,
): Promise<Response> => {
  requireCronSecret(request);
  const admin = createAdminClient();
  const claude = createClaudeClient();
  const now = () => new Date();

  // A block renewal runs the same pipeline as generate-plan, scoped to the plan's owner.
  const renewPlan: RenewPlan = async (userId, allowAi) => {
    const service = createPlanService({
      repository: createPlanRepository(admin, userId),
      designer: allowAi && claude ? createPlanDesigner(claude, env().ANTHROPIC_MODEL) : null,
      now,
    });
    const { jobId, isNew } = await service.start('block_renewal');
    // A job the user started is already replacing the plan.
    if (!isNew) return false;
    return service.run(jobId);
  };

  const service = createAdaptService({
    repository: createAdaptRepository(admin),
    renewPlan,
    now,
  });
  return json(await service.runBatch(), 200, cors);
};
