import { createClaudeClient } from '../_shared/ai/claudeClient.ts';
import { requireUser } from '../_shared/auth/requireUser.ts';
import { createConversationRepository } from '../_shared/coach/conversationRepository.ts';
import { createSnapshotRepository } from '../_shared/coach/snapshotRepository.ts';
import { env } from '../_shared/config/env.ts';
import { json } from '../_shared/http/responses.ts';
import { runInBackground } from '../_shared/http/runInBackground.ts';
import { createPlanDesigner } from '../_shared/planning/aiDesigner.ts';
import { createPlanRepository } from '../_shared/planning/repository.ts';
import { createPlanService } from '../_shared/planning/service.ts';
import { parseJsonBody } from '../_shared/validation/parseJsonBody.ts';
import { createDecisionRepository } from './repository.ts';
import { proposalDecisionSchema } from './schema.ts';
import { createDecisionService } from './service.ts';

/** POST /coach-proposal { proposal_id, decision } → 200 { status, job_id? }. */
export const handler = async (
  request: Request,
  cors: Record<string, string>,
): Promise<Response> => {
  const { userId, client } = await requireUser(request);
  const body = await parseJsonBody(request, proposalDecisionSchema);
  const planRepository = createPlanRepository(client, userId);
  const now = () => new Date();

  const service = createDecisionService({
    conversation: createConversationRepository(client, userId),
    snapshot: createSnapshotRepository(client, userId),
    planRepository,
    decisions: createDecisionRepository(client),
    now,
    // An approved rebuild runs the same pipeline (and limits) as "rebuild my plan".
    startRebuild: async () => {
      const claude = createClaudeClient();
      const plans = createPlanService({
        repository: planRepository,
        designer: claude ? createPlanDesigner(claude, env().ANTHROPIC_MODEL) : null,
        now,
      });
      const { jobId, isNew } = await plans.start('coach');
      if (isNew) {
        runInBackground('coach_rebuild', async () => {
          await plans.run(jobId);
        });
      }
      return jobId;
    },
  });
  return json(await service.decide(body), 200, cors);
};
