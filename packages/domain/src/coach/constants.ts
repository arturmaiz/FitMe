/**
 * The AI coach's vocabulary, shared by the database check constraints, the Edge Functions and the
 * UI. The coach is Claude, called only from Edge Functions; everything here is deterministic.
 */
export const COACH_THREAD_KINDS = ['chat', 'checkin', 'outreach'] as const;
export type CoachThreadKind = (typeof COACH_THREAD_KINDS)[number];

export const COACH_MESSAGE_ROLES = ['user', 'coach'] as const;
export type CoachMessageRole = (typeof COACH_MESSAGE_ROLES)[number];

/** `safety` is the fixed red-flag notice the server adds; it never comes from the model. */
export const COACH_MESSAGE_KINDS = ['chat', 'checkin', 'outreach', 'safety'] as const;
export type CoachMessageKind = (typeof COACH_MESSAGE_KINDS)[number];

export const PROPOSAL_STATUSES = ['pending', 'approved', 'rejected', 'expired'] as const;
export type ProposalStatus = (typeof PROPOSAL_STATUSES)[number];

/** Longest message a trainee may send. */
export const COACH_MESSAGE_MAX = 1000;
/** Longest coach memory (`coach_notes`); the coach rewrites it whole, so it stays short. */
export const COACH_NOTES_MAX = 600;
/** A proposal nobody answered expires after this many days. */
export const PROPOSAL_TTL_DAYS = 7;
