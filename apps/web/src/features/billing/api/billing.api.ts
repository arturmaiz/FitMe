import { isTier, type Tier } from '@hayde/domain';

import { unwrap } from '@shared/api/apiError';
import { supabase } from '@shared/api/supabaseClient';

/** The tier that applies now, as the server computes it (`current_tier()`). */
export const fetchTier = async (): Promise<Tier> => {
  const tier: unknown = unwrap(await supabase.rpc('current_tier'));
  return isTier(tier) ? tier : 'free';
};
