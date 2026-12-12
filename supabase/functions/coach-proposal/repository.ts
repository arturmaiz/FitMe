import { z } from 'zod';

import type { AppliedItem } from '../_shared/coach/planEdits.ts';
import type { SupabaseClient } from '@supabase/supabase-js';

const statusSchema = z.enum(['pending', 'approved', 'rejected', 'expired']);
export type ProposalStatus = z.output<typeof statusSchema>;

const fail = (operation: string, error: { message: string } | null): never => {
  throw new Error(`${operation} failed: ${error?.message ?? 'no data'}`);
};

/** The decision RPCs. They run as the caller and check ownership themselves. */
export const createDecisionRepository = (client: SupabaseClient) => ({
  apply: async (
    proposalId: string,
    items: readonly AppliedItem[],
    sessions: readonly { id: string; day_of_week: number }[],
    jobId: string | null,
  ): Promise<ProposalStatus> => {
    const { data, error } = await client.rpc('apply_coach_proposal', {
      p_proposal: proposalId,
      p_items: items,
      p_sessions: sessions,
      p_job: jobId,
    });
    return error ? fail('apply', error) : statusSchema.parse(data);
  },

  reject: async (proposalId: string, isExpired: boolean): Promise<ProposalStatus> => {
    const { data, error } = await client.rpc('reject_coach_proposal', {
      p_proposal: proposalId,
      p_expire: isExpired,
    });
    return error ? fail('reject', error) : statusSchema.parse(data);
  },
});

export type DecisionRepository = ReturnType<typeof createDecisionRepository>;
