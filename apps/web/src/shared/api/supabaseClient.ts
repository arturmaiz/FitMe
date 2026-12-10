import { createClient } from '@supabase/supabase-js';

import { env } from '@shared/config/env';

if (!env.VITE_SUPABASE_URL || !env.VITE_SUPABASE_PUBLISHABLE_KEY) {
  throw new Error(
    'Supabase is not configured: set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in apps/web/.env.local (see .env.example).',
  );
}

/** The only module that imports supabase-js. Data access goes through `features/<x>/api/*.api.ts`. */
export const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY, {
  auth: { flowType: 'pkce' },
});
