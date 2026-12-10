import { createUserClient } from '../db/userClient.ts';
import { HttpError } from '../http/errors.ts';

import type { SupabaseClient } from '@supabase/supabase-js';

export interface AuthenticatedRequest {
  userId: string;
  client: SupabaseClient;
}

/** Verifies the caller's JWT with Supabase Auth and returns an RLS-scoped client for them. */
export const requireUser = async (request: Request): Promise<AuthenticatedRequest> => {
  const authorization = request.headers.get('Authorization');
  if (!authorization?.startsWith('Bearer ')) throw new HttpError(401, 'unauthorized');
  const client = createUserClient(authorization);
  const { data, error } = await client.auth.getUser(authorization.slice('Bearer '.length));
  if (error || !data.user) throw new HttpError(401, 'unauthorized');
  return { userId: data.user.id, client };
};
