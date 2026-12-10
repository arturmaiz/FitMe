import Anthropic from '@anthropic-ai/sdk';

import { env } from '../config/env.ts';

/** A Claude client, or null when no API key is configured (the rule-based planner takes over). */
export const createClaudeClient = (): Anthropic | null => {
  const apiKey = env().ANTHROPIC_API_KEY;
  // Retries would stack on top of the function's own retry-with-feedback, so the SDK makes one try.
  return apiKey ? new Anthropic({ apiKey, maxRetries: 0, timeout: 60_000 }) : null;
};

export { Anthropic };
