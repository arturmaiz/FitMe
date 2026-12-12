import { hasFeature, isTier, planChangeSchema, type ProposalDecision } from '@hayde/domain';

import { checkPlanChange } from '../_shared/coach/planEdits.ts';
import { HttpError } from '../_shared/http/errors.ts';
import { logger } from '../_shared/logging/logger.ts';

import type { ConversationRepository } from '../_shared/coach/conversationRepository.ts';
import type { SnapshotRepository } from '../_shared/coach/snapshotRepository.ts';
import type { PlanRepository } from '../_shared/planning/repository.ts';
import type { DecisionRepository } from './repository.ts';
import type { DecisionResult } from './schema.ts';

/** Starts a new block through the generate-plan pipeline and returns the job to follow. */
export type StartRebuild = () => Promise<string>;

export interface DecisionServiceDeps {
  conversation: ConversationRepository;
  snapshot: SnapshotRepository;
  planRepository: PlanRepository;
  decisions: DecisionRepository;
  startRebuild: StartRebuild;
  now: () => Date;
}

/**
 * The trainee's answer to a proposal. Approval re-checks the change against today's plan and
 * safety allowlist before anything is written; a change that no longer fits expires instead.
 */
export const createDecisionService = (deps: DecisionServiceDeps) => ({
  decide: async ({ proposal_id: id, decision }: ProposalDecision): Promise<DecisionResult> => {
    const proposal = await deps.conversation.getProposal(id);
    if (!proposal) throw new HttpError(404, 'not_found');
    if (decision === 'reject') return { status: await deps.decisions.reject(id, false) };
    if (proposal.status !== 'pending')
      return { status: proposal.status as DecisionResult['status'] };

    const tier = await deps.snapshot.getTier();
    if (!isTier(tier) || !hasFeature(tier, 'coach_plan_changes')) {
      throw new HttpError(403, 'premium_required');
    }
    const change = planChangeSchema.safeParse(proposal.change);
    if (!change.success) return { status: await deps.decisions.reject(id, true) };

    const plan = await deps.snapshot.getActivePlan();
    if (!plan || plan.id !== proposal.plan_id) {
      // The plan moved on: the RPC marks the proposal expired.
      return { status: await deps.decisions.apply(id, [], [], null) };
    }
    if (change.data.kind === 'rebuild_block') {
      const jobId = await deps.startRebuild();
      return { status: await deps.decisions.apply(id, [], [], jobId), job_id: jobId };
    }

    const checked = await checkPlanChange(deps.planRepository, plan, change.data, deps.now());
    if (!checked.ok) {
      logger.warn('coach_proposal.no_longer_valid', {
        kind: change.data.kind,
        errors: checked.errors.length,
      });
      return { status: await deps.decisions.reject(id, true) };
    }
    return { status: await deps.decisions.apply(id, checked.items, checked.sessions, null) };
  },
});
