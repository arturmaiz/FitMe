import { createClaudeClient } from '../_shared/ai/claudeClient.ts';
import { requireUser } from '../_shared/auth/requireUser.ts';
import { createCoachModel } from '../_shared/coach/coachModel.ts';
import { createConversationRepository } from '../_shared/coach/conversationRepository.ts';
import { createSnapshotRepository } from '../_shared/coach/snapshotRepository.ts';
import { env } from '../_shared/config/env.ts';
import { logger } from '../_shared/logging/logger.ts';
import { createPlanRepository } from '../_shared/planning/repository.ts';
import { parseJsonBody } from '../_shared/validation/parseJsonBody.ts';
import { coachChatRequestSchema } from './schema.ts';
import { createChatService } from './service.ts';

import type { ChatEvent } from './schema.ts';

const encoder = new TextEncoder();

/**
 * POST /coach-chat { client_id, message } → a newline-delimited JSON stream: the saved message,
 * any safety notice, text deltas as the coach writes, a proposal card if there is one, and a
 * final `done`. Allowance and availability errors come back as plain JSON before streaming.
 */
export const handler = async (
  request: Request,
  cors: Record<string, string>,
): Promise<Response> => {
  const { userId, client } = await requireUser(request);
  const body = await parseJsonBody(request, coachChatRequestSchema);
  const claude = createClaudeClient();
  const service = createChatService({
    userId,
    conversation: createConversationRepository(client, userId),
    snapshot: createSnapshotRepository(client, userId),
    planRepository: createPlanRepository(client, userId),
    model: claude ? createCoachModel(claude, env().ANTHROPIC_MODEL) : null,
    now: () => new Date(),
  });
  const prepared = await service.prepare();

  const stream = new ReadableStream<Uint8Array>({
    start: async (controller) => {
      const emit = (event: ChatEvent) => {
        controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      };
      try {
        await service.run(body, prepared, emit);
      } catch (error) {
        logger.error('coach_chat.failed', { error });
        emit({ type: 'error', code: 'internal_error' });
      } finally {
        controller.close();
      }
    },
  });
  return new Response(stream, {
    status: 200,
    headers: {
      ...cors,
      'Content-Type': 'application/x-ndjson; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
};
