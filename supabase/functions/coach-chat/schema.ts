import type { StoredMessage } from '../_shared/coach/conversationRepository.ts';

/** Request body of POST /coach-chat; shared with the web client through the domain package. */
export { coachChatRequestSchema } from '@hayde/domain';

/** What the coach has left to say this week (Free) or today (premium fair use). */
export interface Allowance {
  used: number;
  limit: number;
  period: 'week' | 'day';
}

/** One line of the newline-delimited JSON stream the client reads. */
export type ChatEvent =
  | { type: 'message'; message: StoredMessage }
  | { type: 'safety'; message: StoredMessage }
  | { type: 'delta'; text: string }
  | { type: 'proposal'; proposal: Record<string, unknown> }
  | { type: 'done'; message: StoredMessage; allowance: Allowance }
  | { type: 'error'; code: string };
