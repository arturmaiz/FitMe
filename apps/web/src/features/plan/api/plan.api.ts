import { z } from 'zod';

import { ApiError, unwrap } from '@shared/api/apiError';
import { supabase } from '@shared/api/supabaseClient';

import type { ActivePlan, PlanJob, PlanRequestReason } from '../model/plan.types';

/**
 * The active plan with its sessions (Monday first), items (in order) and what this week's
 * adaptation changed, or null if there is no plan.
 */
export const fetchActivePlan = async (): Promise<ActivePlan | null> => {
  const plan = unwrap(
    await supabase
      .from('plans')
      .select('*, plan_sessions(*, plan_items(*)), plan_adaptations(*)')
      .eq('status', 'active')
      .maybeSingle(),
  );
  if (!plan) return null;
  const { plan_sessions: sessions, plan_adaptations: adaptations, ...rest } = plan;
  return {
    ...rest,
    adaptation: adaptations.find((row) => row.week_index === rest.week_index) ?? null,
    sessions: sessions
      .map(({ plan_items: items, ...session }) => ({
        ...session,
        items: [...items].sort((a, b) => a.position - b.position),
      }))
      .sort((a, b) => a.day_of_week - b.day_of_week),
  };
};

const startResponseSchema = z.object({ job_id: z.uuid() });
const errorBodySchema = z.object({ error: z.string() });

/** Asks `generate-plan` for a new plan. Resolves at once with the job to follow. */
export const startPlanGeneration = async (reason: PlanRequestReason): Promise<string> => {
  const result: { data: unknown; error: unknown } = await supabase.functions.invoke(
    'generate-plan',
    { body: { reason } },
  );
  const { data, error } = result;
  if (error) {
    // The function answers errors as { error: code }; surface the code so the UI can explain it.
    const context: unknown = (error as { context?: unknown }).context;
    const body: unknown =
      context instanceof Response ? await context.json().catch(() => null) : null;
    const parsed = errorBodySchema.safeParse(body);
    const message = error instanceof Error ? error.message : 'generate-plan failed';
    throw new ApiError(message, parsed.success ? parsed.data.error : undefined);
  }
  return startResponseSchema.parse(data).job_id;
};

export const fetchPlanJob = async (id: string): Promise<PlanJob> =>
  unwrap(await supabase.from('plan_jobs').select('*').eq('id', id).single());

/** Calls `onChange` whenever the job's row changes (Realtime). Returns the unsubscribe. */
export const subscribeToPlanJob = (id: string, onChange: () => void): (() => void) => {
  const channel = supabase
    .channel(`plan-job-${id}`)
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'plan_jobs', filter: `id=eq.${id}` },
      onChange,
    )
    .subscribe();
  return () => {
    void supabase.removeChannel(channel);
  };
};
