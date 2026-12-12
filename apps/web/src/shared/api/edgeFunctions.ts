import { z } from 'zod';

import { env } from '@shared/config/env';

import { ApiError } from './apiError';
import { supabase } from './supabaseClient';

const errorBodySchema = z.object({ error: z.string() });

/** Reads `{ error: code }` from an Edge Function error response, if there is one. */
const errorCode = async (response: Response): Promise<string | undefined> => {
  const body: unknown = await response.json().catch(() => null);
  const parsed = errorBodySchema.safeParse(body);
  return parsed.success ? parsed.data.error : undefined;
};

/**
 * Calls an Edge Function and returns its JSON body. Errors carry the function's error code
 * (`rate_limited`, `premium_required`, …) so the UI can explain them.
 */
export const invokeEdgeFunction = async (name: string, body: unknown): Promise<unknown> => {
  const result: { data: unknown; error: unknown } = await supabase.functions.invoke(name, {
    body: body as Record<string, unknown>,
  });
  if (!result.error) return result.data;
  const context: unknown = (result.error as { context?: unknown }).context;
  const code = context instanceof Response ? await errorCode(context) : undefined;
  const message = result.error instanceof Error ? result.error.message : `${name} failed`;
  throw new ApiError(message, code);
};

/**
 * Calls an Edge Function that streams newline-delimited JSON, handing each parsed line to
 * `onEvent` as it arrives. Resolves when the stream ends; `signal` cancels it.
 */
export const streamEdgeFunction = async (
  name: string,
  body: unknown,
  onEvent: (event: unknown) => void,
  signal?: AbortSignal,
): Promise<void> => {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new ApiError('Not signed in', 'unauthorized');
  const response = await fetch(`${env.VITE_SUPABASE_URL}/functions/v1/${name}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      apikey: env.VITE_SUPABASE_PUBLISHABLE_KEY,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    signal: signal ?? null,
  });
  if (!response.ok || !response.body) {
    throw new ApiError(`${name} failed`, await errorCode(response));
  }
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      if (line.trim() !== '') onEvent(JSON.parse(line));
    }
  }
  if (buffer.trim() !== '') onEvent(JSON.parse(buffer));
};
