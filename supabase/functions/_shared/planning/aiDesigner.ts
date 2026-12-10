import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';

import { Anthropic } from '../_shared/ai/claudeClient.ts';
import { buildRetryPrompt, buildUserPrompt, type PromptContext, SYSTEM_PROMPT } from './prompt.ts';
import { aiPlanSchema } from './schema.ts';

export type AiOutcome = 'ok' | 'invalid' | 'refused' | 'error';

export interface AiAttempt {
  /** The parsed plan, still to be validated, or null when there is none. */
  draft: unknown;
  outcome: AiOutcome;
  /** Claude replied, so a retry can continue the conversation with feedback. */
  hasReply: boolean;
  model: string;
  inputTokens: number;
  outputTokens: number;
  cacheReadTokens: number;
  latencyMs: number;
}

/** Designs a plan with Claude. One instance per job, so a retry continues the same conversation. */
export interface PlanDesigner {
  design: (context: PromptContext, retryErrors?: readonly string[]) => Promise<AiAttempt>;
}

export const createPlanDesigner = (client: Anthropic, model: string): PlanDesigner => {
  const messages: Anthropic.Beta.BetaMessageParam[] = [];

  return {
    design: async (context, retryErrors) => {
      const allowedIds = context.allowlist.allowed.map((exercise) => exercise.id);
      const swappableIds = context.allowlist.blocked.map(({ exercise }) => exercise.id);
      messages.push({
        role: 'user',
        content: retryErrors ? buildRetryPrompt(retryErrors) : buildUserPrompt(context),
      });

      const started = Date.now();
      const attempt = { model, inputTokens: 0, outputTokens: 0, cacheReadTokens: 0 };
      try {
        const response = await client.beta.messages.parse({
          model,
          max_tokens: 16000,
          betas: ['server-side-fallback-2026-07-01'],
          // A safety-classifier decline is retried on a fallback model inside the same call.
          fallbacks: 'default',
          thinking: { type: 'adaptive' },
          output_config: {
            effort: 'medium',
            format: betaZodOutputFormat(aiPlanSchema(allowedIds, swappableIds)),
          },
          system: [{ type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } }],
          messages,
        });
        messages.push({ role: 'assistant', content: response.content });
        const usage = {
          model: response.model,
          inputTokens: response.usage.input_tokens,
          outputTokens: response.usage.output_tokens,
          cacheReadTokens: response.usage.cache_read_input_tokens ?? 0,
          latencyMs: Date.now() - started,
        };
        if (response.stop_reason === 'refusal') {
          return { ...usage, draft: null, outcome: 'refused', hasReply: false };
        }
        if (response.stop_reason === 'max_tokens' || response.parsed_output === null) {
          return { ...usage, draft: null, outcome: 'invalid', hasReply: true };
        }
        return { ...usage, draft: response.parsed_output, outcome: 'ok', hasReply: true };
      } catch (error) {
        // API failures end the AI attempt; output that does not parse counts as invalid.
        messages.pop();
        const outcome: AiOutcome = error instanceof Anthropic.APIError ? 'error' : 'invalid';
        return {
          ...attempt,
          draft: null,
          outcome,
          hasReply: false,
          latencyMs: Date.now() - started,
        };
      }
    },
  };
};
