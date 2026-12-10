import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { env } from '../config/env.ts';

/**
 * A service-role client: it bypasses RLS. Only the cron, webhook and account-deletion functions
 * may import this file (lint-enforced), and every query they make filters by user explicitly.
 */
export const createAdminClient = (): SupabaseClient => {
  const key = env().SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error('SUPABASE_SERVICE_ROLE_KEY is not configured');
  return createClient(env().SUPABASE_URL, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
};
