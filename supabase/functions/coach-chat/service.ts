import {
  buildAllowlist,
  COACH_FREE_MESSAGES_PER_WEEK,
  COACH_MESSAGES_PER_DAY,
  type CoachChatRequest,
  detectRedFlags,
  hasFeature,
  isTier,
  type Tier,
} from '@hayde/domain';

import { checkPlanChange } from '../_shared/coach/planEdits.ts';
import { buildChatPrompt, COACH_SYSTEM_PROMPT, safetyNotice } from '../_shared/coach/prompt.ts';
import { buildCoachContext } from '../_shared/coach/snapshot.ts';
import { parseProposal, proposeTool, REMEMBER_TOOL } from '../_shared/coach/tools.ts';
import { HttpError } from '../_shared/http/errors.ts';
import { logger } from '../_shared/logging/logger.ts';
import { loadPlannerInput } from '../_shared/planning/service.ts';

import type { CoachModel } from '../_shared/coach/coachModel.ts';
import type { ConversationRepository } from '../_shared/coach/conversationRepository.ts';
import type { SnapshotRepository } from '../_shared/coach/snapshotRepository.ts';
import type { PlanRepository } from '../_shared/planning/repository.ts';
import type { Allowance, ChatEvent } from './schema.ts';

const DAY_MS = 86_400_000;
const HISTORY_MESSAGES = 16;

export interface ChatServiceDeps {
  userId: string;
  conversation: ConversationRepository;
  snapshot: SnapshotRepository;
  planRepository: PlanRepository;
  /** Null when no Anthropic key is configured. */
  model: CoachModel | null;
  now: () => Date;
}

export interface PreparedChat {
  tier: Tier;
  allowance: Allowance;
  model: CoachModel;
}

/** Free users get a weekly allowance; premium users a daily fair-use cap. */
const allowanceFor = async (deps: ChatServiceDeps, tier: Tier): Promise<Allowance> => {
  const isFull = hasFeature(tier, 'ai_coach');
  const window = isFull ? DAY_MS : 7 * DAY_MS;
  const used = await deps.conversation.countAiRequestsSince(
    'coach_chat',
    new Date(deps.now().getTime() - window),
  );
  return isFull
    ? { used, limit: COACH_MESSAGES_PER_DAY, period: 'day' }
    : { used, limit: COACH_FREE_MESSAGES_PER_WEEK, period: 'week' };
};

/** The trainee's allowed exercises, when the coach may propose plan changes. */
const allowedExercises = async (deps: ChatServiceDeps, tier: Tier): Promise<string[] | null> => {
  if (!hasFeature(tier, 'coach_plan_changes')) return null;
  try {
    const { input } = await loadPlannerInput({ repository: deps.planRepository, now: deps.now });
    return buildAllowlist(input).allowed.map((exercise) => exercise.id);
  } catch {
    // No goal yet: the coach can still talk, it just can't propose changes.
    return null;
  }
};

export const createChatService = (deps: ChatServiceDeps) => ({
  /** Checks the allowance before anything streams, so refusals are plain JSON errors. */
  prepare: async (): Promise<PreparedChat> => {
    if (!deps.model) throw new HttpError(503, 'coach_unavailable');
    const stored = await deps.snapshot.getTier();
    const tier: Tier = isTier(stored) ? stored : 'free';
    const allowance = await allowanceFor(deps, tier);
    if (allowance.used >= allowance.limit) {
      throw new HttpError(429, allowance.period === 'week' ? 'allowance_used' : 'rate_limited');
    }
    return { tier, allowance, model: deps.model };
  },

  /** Saves the message, streams the reply and handles any tool calls. Emits events throughout. */
  run: async (
    request: CoachChatRequest,
    { tier, allowance, model }: PreparedChat,
    emit: (event: ChatEvent) => void,
  ): Promise<void> => {
    const { conversation } = deps;
    const threadId = await conversation.chatThread();
    const history = await conversation.recentMessages(HISTORY_MESSAGES);
    const userMessage = await conversation.addMessage({
      id: request.client_id,
      threadId,
      role: 'user',
      kind: 'chat',
      content: request.message,
    });
    emit({ type: 'message', message: userMessage });

    const redFlags = detectRedFlags(request.message);
    if (redFlags.length > 0) {
      const safety = await conversation.addMessage({
        threadId,
        role: 'coach',
        kind: 'safety',
        content: safetyNotice(redFlags),
      });
      emit({ type: 'safety', message: safety });
    }

    const [context, allowedIds] = await Promise.all([
      buildCoachContext(deps.snapshot, deps.userId, deps.now()),
      allowedExercises(deps, tier),
    ]);
    const canPropose = allowedIds !== null && context.plan !== null;
    const reply = await model.reply(
      {
        system: COACH_SYSTEM_PROMPT,
        user: buildChatPrompt({
          snapshot: context.text,
          allowedIds: canPropose ? allowedIds : null,
          history: history.filter((message) => message.id !== request.client_id),
          message: request.message,
          redFlags,
        }),
        tools: [
          REMEMBER_TOOL,
          ...(canPropose && context.plan ? [proposeTool(context.plan, allowedIds)] : []),
        ],
      },
      (text) => {
        emit({ type: 'delta', text });
      },
    );
    await conversation.logAiRequest('coach_chat', reply.usage);
    if (reply.usage.outcome !== 'ok') {
      emit({
        type: 'error',
        code: reply.usage.outcome === 'refused' ? 'coach_refused' : 'coach_failed',
      });
      return;
    }

    const proposals = reply.toolCalls.filter((call) => call.name === 'propose_plan_change');
    const coachMessage = await conversation.addMessage({
      threadId,
      role: 'coach',
      kind: 'chat',
      content:
        reply.text || (proposals.length > 0 ? 'Here is a change you can look at.' : 'Noted.'),
    });

    for (const call of reply.toolCalls) {
      if (call.name === 'remember') {
        const notes = (call.input as { notes?: unknown }).notes;
        if (typeof notes === 'string') await conversation.saveNotes(notes);
      }
    }
    const proposal = proposals[0] ? parseProposal(proposals[0].input) : null;
    if (proposal && context.plan && canPropose) {
      const checked = await checkPlanChange(
        deps.planRepository,
        context.plan,
        proposal.change,
        deps.now(),
      );
      if (checked.ok) {
        const saved = await conversation.addProposal({
          messageId: coachMessage.id,
          planId: context.plan.id,
          change: proposal.change,
          diff: checked.diff,
          reason: proposal.reason,
        });
        emit({ type: 'proposal', proposal: saved });
      } else {
        logger.warn('coach_chat.proposal_rejected', {
          kind: proposal.change.kind,
          errors: checked.errors.length,
        });
      }
    }
    emit({
      type: 'done',
      message: coachMessage,
      allowance: { ...allowance, used: allowance.used + 1 },
    });
  },
});
