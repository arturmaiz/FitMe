import { createClaudeClient } from '../_shared/ai/claudeClient.ts';
import { requireCronSecret } from '../_shared/auth/requireCronSecret.ts';
import { createCoachModel } from '../_shared/coach/coachModel.ts';
import { env } from '../_shared/config/env.ts';
import { createAdminClient } from '../_shared/db/adminClient.ts';
import { json } from '../_shared/http/responses.ts';
import { createCheckinRepository } from './repository.ts';
import { createCheckinService } from './service.ts';

/**
 * POST /coach-checkin, called hourly by pg_cron with the cron secret. Writes the weekly check-in
 * for every plan adapt-plans moved on, then lets the coach reach out to premium trainees when the
 * coachOutreach rules find something worth saying.
 */
export const handler = async (
  request: Request,
  cors: Record<string, string>,
): Promise<Response> => {
  requireCronSecret(request);
  const admin = createAdminClient();
  const claude = createClaudeClient();
  const service = createCheckinService({
    admin,
    repository: createCheckinRepository(admin),
    model: claude ? createCoachModel(claude, env().ANTHROPIC_MODEL) : null,
    now: () => new Date(),
  });
  return json(await service.runBatch(), 200, cors);
};
