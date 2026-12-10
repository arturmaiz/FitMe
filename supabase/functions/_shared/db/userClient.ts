import { createClient, type SupabaseClient } from '@supabase/supabase-js';

import { env } from '../config/env.ts';

/**
 * A Supabase client that acts as the calling user: every query runs under their JWT, so RLS
 * applies exactly as it does in the browser. This is the default for every function.
 */
export const createUserClient = (authorization: string): SupabaseClient =>
  createClient(env().SUPABASE_URL, env().SUPABASE_ANON_KEY, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
