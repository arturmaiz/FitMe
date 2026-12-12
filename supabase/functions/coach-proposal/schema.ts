/** Request body of POST /coach-proposal; shared with the web client through the domain package. */
export { proposalDecisionSchema } from '@hayde/domain';

export interface DecisionResult {
  status: 'pending' | 'approved' | 'rejected' | 'expired';
  /** A rebuild was approved: the plan job to follow. */
  job_id?: string;
}
