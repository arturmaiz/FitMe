import { createClient } from '@supabase/supabase-js';

import { env } from '@shared/config/env';
import type { Database } from '@shared/types/database.types';

/**
 * The only module that imports supabase-js. Data access goes through `features/<x>/api/*.api.ts`;
 * the publishable key is safe in the browser because every table is protected by RLS.
 */
export const supabase = createClient<Database>(
  env.VITE_SUPABASE_URL,
  env.VITE_SUPABASE_PUBLISHABLE_KEY,
  { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true } },
);

export type { Session, User } from '@supabase/supabase-js';
