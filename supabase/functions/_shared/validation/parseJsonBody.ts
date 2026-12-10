import { HttpError } from '../http/errors.ts';

import type { z } from 'zod';

const MAX_BODY_BYTES = 16 * 1024;

/** Reads and validates a JSON body; anything malformed, oversized or off-schema is a 400. */
export const parseJsonBody = async <T extends z.ZodType>(
  request: Request,
  schema: T,
): Promise<z.output<T>> => {
  const text = await request.text();
  if (text.length > MAX_BODY_BYTES) throw new HttpError(413, 'body_too_large');
  let body: unknown;
  try {
    body = text === '' ? {} : JSON.parse(text);
  } catch {
    throw new HttpError(400, 'invalid_json');
  }
  const result = schema.safeParse(body);
  if (!result.success) throw new HttpError(400, 'invalid_body');
  return result.data;
};
