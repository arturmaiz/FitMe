import { env } from '../config/env.ts';

const ALLOWED_HEADERS = 'authorization, x-client-info, apikey, content-type';

/** CORS headers for the request's origin, only when it is one of the app's own origins. */
export const corsHeaders = (request: Request): Record<string, string> => {
  const origin = request.headers.get('Origin');
  const allowed = env()
    .ALLOWED_ORIGINS.split(',')
    .map((value) => value.trim());
  if (!origin || !allowed.includes(origin)) return { Vary: 'Origin' };
  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Headers': ALLOWED_HEADERS,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
};
