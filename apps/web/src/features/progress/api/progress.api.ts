import type { BodyMetricInput } from '@hayde/domain';

import { unwrap } from '@shared/api/apiError';
import { supabase } from '@shared/api/supabaseClient';
import type { Database } from '@shared/types/database.types';
import type { TableRow } from '@shared/types/db';

type Functions = Database['public']['Functions'];
type Rows<F extends keyof Functions> = Functions[F]['Returns'];

export type BodyMetric = TableRow<'body_metrics'>;
export type Milestone = TableRow<'milestones'>;
export type ProgressSummary = Rows<'progress_summary'>[number];
export type DailyTotal = Rows<'progress_daily'>[number];
export type StrengthDay = Rows<'progress_strength'>[number];
export type RunEntry = Rows<'progress_runs'>[number];
export type MuscleSets = Rows<'progress_muscles'>[number];
export type PersonalRecord = Rows<'progress_prs'>[number];

const EMPTY_SUMMARY: ProgressSummary = {
  current_streak_weeks: 0,
  best_streak_weeks: 0,
  total_sessions: 0,
  total_minutes: 0,
  sessions_this_month: 0,
  minutes_this_month: 0,
};

export const fetchBodyMetrics = async (): Promise<BodyMetric[]> =>
  unwrap(
    await supabase
      .from('body_metrics')
      .select('*')
      .order('measured_on', { ascending: false })
      .limit(365),
  );

export const createBodyMetric = async (input: BodyMetricInput): Promise<BodyMetric> =>
  unwrap(await supabase.from('body_metrics').insert(input).select('*').single());

export const updateBodyMetric = async ({
  id,
  input,
}: {
  id: string;
  input: BodyMetricInput;
}): Promise<BodyMetric> =>
  unwrap(await supabase.from('body_metrics').update(input).eq('id', id).select('*').single());

export const deleteBodyMetric = async (id: string): Promise<void> => {
  unwrap(await supabase.from('body_metrics').delete().eq('id', id));
};

// Aggregates computed in Postgres (`progress_*` RPCs). The premium ones answer 42501 for Free
// users, so the UI only calls them when the tier allows.

export const fetchProgressSummary = async (): Promise<ProgressSummary> =>
  unwrap(await supabase.rpc('progress_summary'))[0] ?? EMPTY_SUMMARY;

export const fetchDailyTotals = async (days: number): Promise<DailyTotal[]> =>
  unwrap(await supabase.rpc('progress_daily', { days }));

export const fetchStrength = async (days: number): Promise<StrengthDay[]> =>
  unwrap(await supabase.rpc('progress_strength', { days }));

export const fetchRuns = async (days: number): Promise<RunEntry[]> =>
  unwrap(await supabase.rpc('progress_runs', { days }));

export const fetchMuscles = async (days: number): Promise<MuscleSets[]> =>
  unwrap(await supabase.rpc('progress_muscles', { days }));

export const fetchPersonalRecords = async (): Promise<PersonalRecord[]> =>
  unwrap(await supabase.rpc('progress_prs', { max_rows: 20 }));

export const fetchMilestones = async (): Promise<Milestone[]> =>
  unwrap(await supabase.from('milestones').select('*').order('achieved_at', { ascending: false }));

/** Marks badges as seen so their reveal plays once. RLS lets a user change only `seen_at`. */
export const markMilestonesSeen = async (ids: readonly string[]): Promise<void> => {
  if (ids.length === 0) return;
  unwrap(
    await supabase
      .from('milestones')
      .update({ seen_at: new Date().toISOString() })
      .in('id', [...ids]),
  );
};
