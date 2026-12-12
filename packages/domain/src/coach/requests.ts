import { z } from 'zod';

import { COACH_MESSAGE_MAX } from './constants.ts';

/** Request body of the `coach-chat` Edge Function. */
export const coachChatRequestSchema = z.object({
  /** Generated on the client, so a retried send never posts the message twice. */
  client_id: z.uuid(),
  message: z.string().trim().min(1).max(COACH_MESSAGE_MAX),
});
export type CoachChatRequest = z.output<typeof coachChatRequestSchema>;

/** Request body of the `coach-proposal` Edge Function: the trainee's answer to a proposal. */
export const proposalDecisionSchema = z.object({
  proposal_id: z.uuid(),
  decision: z.enum(['approve', 'reject']),
});
export type ProposalDecision = z.output<typeof proposalDecisionSchema>;
