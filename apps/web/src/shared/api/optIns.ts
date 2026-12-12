import { useQuery } from '@tanstack/react-query';

import { unwrap } from './apiError';
import { queryKeys } from './queryKeys';
import { supabase } from './supabaseClient';

export interface OptIns {
  nutrition: boolean;
}

const fetchOptIns = async (): Promise<OptIns> => {
  const row = unwrap(await supabase.from('nutrition_settings').select('is_enabled').maybeSingle());
  return { nutrition: row?.is_enabled === true };
};

/**
 * Which opt-in features the trainee has turned on, for the navigation. It lives here rather than
 * in the feature so the app shell doesn't load the whole Nutrition feature up front; the feature
 * invalidates `queryKeys.optIns` when its switch changes.
 */
export const useOptIns = () => useQuery({ queryKey: queryKeys.optIns, queryFn: fetchOptIns });
