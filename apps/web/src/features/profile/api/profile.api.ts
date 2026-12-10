import type { ProfileInput } from '@hayde/domain';

import { unwrap } from '@shared/api/apiError';
import { supabase } from '@shared/api/supabaseClient';
import type { TableRow } from '@shared/types/db';

export type Profile = TableRow<'profiles'>;

/** RLS returns only the signed-in user's row, so no user filter is needed. */
export const fetchProfile = async (): Promise<Profile> =>
  unwrap(await supabase.from('profiles').select('*').single());

export const updateProfile = async (id: string, input: ProfileInput): Promise<Profile> =>
  unwrap(await supabase.from('profiles').update(input).eq('id', id).select('*').single());

export const setHealthConsent = async (id: string, hasConsent: boolean): Promise<Profile> =>
  unwrap(
    await supabase
      .from('profiles')
      .update({ health_consent_at: hasConsent ? new Date().toISOString() : null })
      .eq('id', id)
      .select('*')
      .single(),
  );
