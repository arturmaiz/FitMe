import type { WorkoutLogInput } from '@hayde/domain';

import { unwrap } from '@shared/api/apiError';
import { supabase } from '@shared/api/supabaseClient';
import type { TableRow } from '@shared/types/db';

export type WorkoutLog = TableRow<'workout_logs'>;
export type SetLog = TableRow<'set_logs'>;
export interface WorkoutWithSets extends WorkoutLog {
  set_logs: SetLog[];
}

const PAGE_SIZE = 100;

export const fetchWorkouts = async (): Promise<WorkoutLog[]> =>
  unwrap(
    await supabase
      .from('workout_logs')
      .select('*')
      .order('performed_at', { ascending: false })
      .limit(PAGE_SIZE),
  );

export const fetchWorkout = async (id: string): Promise<WorkoutWithSets> => {
  const workout = unwrap(await supabase.from('workout_logs').select('*').eq('id', id).single());
  const sets = unwrap(
    await supabase
      .from('set_logs')
      .select('*')
      .eq('workout_log_id', id)
      .order('set_number', { ascending: true }),
  );
  return { ...workout, set_logs: sets };
};

/** Creates or updates a workout and replaces its sets atomically (see save_workout_log). */
export const saveWorkoutLog = async (id: string, input: WorkoutLogInput): Promise<string> => {
  const { sets, ...workout } = input;
  return unwrap(await supabase.rpc('save_workout_log', { workout: { ...workout, id }, sets }));
};

/** The manual editor's save: its sets are one list, numbered in order. */
export const saveWorkout = async ({
  id,
  input,
}: {
  id: string;
  input: WorkoutLogInput;
}): Promise<string> =>
  saveWorkoutLog(id, {
    ...input,
    sets: input.sets.map((set, index) => ({ ...set, set_number: index + 1 })),
  });

export const deleteWorkout = async (id: string): Promise<void> => {
  unwrap(await supabase.from('workout_logs').delete().eq('id', id));
};
