import { Anthropic } from '../ai/claudeClient.ts';

import type { AiUsage } from './conversationRepository.ts';

export interface ToolCall {
  name: string;
  input: unknown;
}

export interface CoachReply {
  text: string;
  toolCalls: ToolCall[];
  usage: AiUsage;
}

export interface CoachTurn {
  system: string;
  user: string;
  tools?: Anthropic.Tool[];
  maxTokens?: number;
}

/** Claude as the coach. `reply` streams text as it arrives; tool calls come with the result. */
export interface CoachModel {
  reply: (turn: CoachTurn, onText?: (delta: string) => void) => Promise<CoachReply>;
}

export const createCoachModel = (client: Anthropic, model: string): CoachModel => ({
  reply: async ({ system, user, tools, maxTokens = 1200 }, onText) => {
    const started = Date.now();
    try {
      const stream = client.messages.stream({
        model,
        max_tokens: maxTokens,
        system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
        messages: [{ role: 'user', content: user }],
        ...(tools && tools.length > 0 ? { tools, tool_choice: { type: 'auto' as const } } : {}),
      });
      if (onText) stream.on('text', (delta) => onText(delta));
      const message = await stream.finalMessage();
      const text = message.content
        .flatMap((block) => (block.type === 'text' ? [block.text] : []))
        .join('')
        .trim();
      const toolCalls = message.content.flatMap((block) =>
        block.type === 'tool_use' ? [{ name: block.name, input: block.input }] : [],
      );
      return {
        text,
        toolCalls,
        usage: {
          model: message.model,
          outcome: message.stop_reason === 'refusal' ? 'refused' : 'ok',
          inputTokens: message.usage.input_tokens,
          outputTokens: message.usage.output_tokens,
          cacheReadTokens: message.usage.cache_read_input_tokens ?? 0,
          latencyMs: Date.now() - started,
        },
      };
    } catch (error) {
      if (!(error instanceof Anthropic.APIError) && !(error instanceof Anthropic.AnthropicError)) {
        throw error;
      }
      return {
        text: '',
        toolCalls: [],
        usage: {
          model,
          outcome: 'error',
          inputTokens: 0,
          outputTokens: 0,
          cacheReadTokens: 0,
          latencyMs: Date.now() - started,
        },
      };
    }
  },
});
