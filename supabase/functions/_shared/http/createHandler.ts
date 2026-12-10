import { logger } from '../logging/logger.ts';
import { corsHeaders } from './cors.ts';
import { HttpError } from './errors.ts';
import { errorResponse } from './responses.ts';

export type Handler = (request: Request, cors: Record<string, string>) => Promise<Response>;

/**
 * Wraps a function handler: answers CORS preflights, accepts only POST, and turns errors into
 * JSON responses. Unknown errors become a bare 500 so internals never leak to the client.
 */
export const createHandler =
  (name: string, handler: Handler) =>
  async (request: Request): Promise<Response> => {
    const cors = corsHeaders(request);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (request.method !== 'POST') return errorResponse(405, 'method_not_allowed', cors);
    try {
      return await handler(request, cors);
    } catch (error) {
      if (error instanceof HttpError) return errorResponse(error.status, error.code, cors);
      logger.error(`${name}.unhandled`, { error });
      return errorResponse(500, 'internal_error', cors);
    }
  };
