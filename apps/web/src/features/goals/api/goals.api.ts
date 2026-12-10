import type { GoalInput } from '@hayde/domain';

import { unwrap } from '@shared/api/apiError';
import { supabase } from '@shared/api/supabaseClient';
import type { TableRow } from '@shared/types/db';

export type Goal = TableRow<'goals'>;

export const fetchGoals = async (): Promise<Goal[]> =>
  unwrap(
    await supabase
      .from('goals')
      .select('*')
      .order('is_active', { ascending: false })
      .order('created_at', { ascending: false }),
  );

export const createGoal = async (input: GoalInput): Promise<Goal> =>
  unwrap(await supabase.from('goals').insert(input).select('*').single());

export const updateGoal = async ({ id, input }: { id: string; input: GoalInput }): Promise<Goal> =>
  unwrap(await supabase.from('goals').update(input).eq('id', id).select('*').single());

export const deleteGoal = async (id: string): Promise<void> => {
  unwrap(await supabase.from('goals').delete().eq('id', id));
};
