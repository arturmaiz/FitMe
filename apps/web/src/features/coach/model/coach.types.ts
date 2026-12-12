import type { ItemSnapshot, PlanChangeDiff, ProposalStatus } from '@hayde/domain';

import type { TableRow } from '@shared/types/db';

export type CoachMessage = Pick<
  TableRow<'coach_messages'>,
  'id' | 'thread_id' | 'role' | 'kind' | 'content' | 'trigger' | 'created_at'
>;

export interface CoachProposal {
  id: string;
  message_id: string;
  kind: string;
  reason: string;
  status: ProposalStatus;
  diff: PlanChangeDiff[];
  result_job_id: string | null;
  created_at: string;
}

export type { ItemSnapshot, PlanChangeDiff };

/** Messages left in the current window: Free gets a weekly allowance, premium a daily cap. */
export interface CoachAllowance {
  used: number;
  limit: number;
  period: 'week' | 'day';
}

/** A reply being written right now. */
export interface StreamingReply {
  /** The trainee's message, shown at once while the server saves it. */
  userMessage: CoachMessage;
  text: string;
}
