import { createClaudeClient } from '../_shared/ai/claudeClient.ts';
import { requireUser } from '../_shared/auth/requireUser.ts';
import { env } from '../_shared/config/env.ts';
import { json } from '../_shared/http/responses.ts';
import { runInBackground } from '../_shared/http/runInBackground.ts';
import { createPlanDesigner } from '../_shared/planning/aiDesigner.ts';
import { createPlanRepository } from '../_shared/planning/repository.ts';
import { createPlanService } from '../_shared/planning/service.ts';
import { parseJsonBody } from '../_shared/validation/parseJsonBody.ts';
import { generatePlanRequestSchema } from './schema.ts';

/**
 * POST /generate-plan → 202 { job_id }. The plan is built in the background; the client follows
 * the job's stages over Realtime.
 */
export const handler = async (
  request: Request,
  cors: Record<string, string>,
): Promise<Response> => {
  const { userId, client } = await requireUser(request);
  const body = await parseJsonBody(request, generatePlanRequestSchema);

  const claude = createClaudeClient();
  const service = createPlanService({
    repository: createPlanRepository(client, userId),
    designer: claude ? createPlanDesigner(claude, env().ANTHROPIC_MODEL) : null,
    now: () => new Date(),
  });

  const { jobId, isNew } = await service.start(body.reason);
  if (isNew) {
    runInBackground('generate_plan', async () => {
      await service.run(jobId);
    });
  }
  return json({ job_id: jobId }, 202, cors);
};
