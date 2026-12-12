import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { useSession } from '@features/auth';
import { useTier } from '@features/billing';
import { queryKeys } from '@shared/api/queryKeys';

import {
  clearCoachNotes,
  decideProposal,
  fetchCoachAllowance,
  fetchCoachMessages,
  fetchCoachNotes,
  fetchCoachProposals,
  subscribeToCoachMessages,
} from './coach.api';

import type { CoachProposal } from '../model/coach.types';

/** The conversation, kept live: check-ins and outreach written by the cron appear on arrival. */
export const useCoachMessages = () => {
  const queryClient = useQueryClient();
  const { session } = useSession();
  const userId = session?.user.id;
  useEffect(() => {
    if (!userId) return;
    return subscribeToCoachMessages(userId, () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.coachMessages });
    });
  }, [userId, queryClient]);
  return useQuery({ queryKey: queryKeys.coachMessages, queryFn: fetchCoachMessages });
};

export const useCoachProposals = () =>
  useQuery({ queryKey: queryKeys.coachProposals, queryFn: fetchCoachProposals });

export const useCoachNotes = () =>
  useQuery({ queryKey: queryKeys.coachNotes, queryFn: fetchCoachNotes });

export const useClearCoachNotes = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: clearCoachNotes,
    onSuccess: () => {
      queryClient.setQueryData(queryKeys.coachNotes, '');
    },
  });
};

export const useCoachAllowance = () => {
  const tier = useTier();
  return useQuery({
    queryKey: [...queryKeys.coachUsage, tier.data],
    queryFn: () => fetchCoachAllowance(tier.data ?? 'free'),
    enabled: tier.data !== undefined,
  });
};

/** Approves or declines a proposal; the card shows the answer at once. */
export const useDecideProposal = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, decision }: { id: string; decision: 'approve' | 'reject' }) =>
      decideProposal(id, decision),
    onSuccess: (result, { id }) => {
      queryClient.setQueryData<CoachProposal[]>(queryKeys.coachProposals, (proposals = []) =>
        proposals.map((proposal) =>
          proposal.id === id
            ? { ...proposal, status: result.status, result_job_id: result.job_id ?? null }
            : proposal,
        ),
      );
      if (result.status === 'approved') {
        void queryClient.invalidateQueries({ queryKey: queryKeys.activePlan });
      }
    },
  });
};
