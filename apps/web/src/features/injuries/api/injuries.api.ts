import type { HealthConditionInput } from '@hayde/domain';

import { unwrap } from '@shared/api/apiError';
import { supabase } from '@shared/api/supabaseClient';
import type { TableRow } from '@shared/types/db';

export type HealthCondition = TableRow<'health_conditions'>;

export const fetchHealthConditions = async (): Promise<HealthCondition[]> =>
  unwrap(
    await supabase
      .from('health_conditions')
      .select('*')
      .order('is_active', { ascending: false })
      .order('severity', { ascending: false })
      .order('created_at', { ascending: false }),
  );

export const createHealthCondition = async (
  input: HealthConditionInput,
): Promise<HealthCondition> =>
  unwrap(await supabase.from('health_conditions').insert(input).select('*').single());

export const updateHealthCondition = async ({
  id,
  input,
}: {
  id: string;
  input: HealthConditionInput;
}): Promise<HealthCondition> =>
  unwrap(await supabase.from('health_conditions').update(input).eq('id', id).select('*').single());

export const deleteHealthCondition = async (id: string): Promise<void> => {
  unwrap(await supabase.from('health_conditions').delete().eq('id', id));
};
