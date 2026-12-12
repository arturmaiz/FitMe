import {
  COACH_NOTES_MAX,
  PLAN_CHANGE_KINDS,
  type PlanChange,
  planChangeSchema,
} from '@hayde/domain';

import type { Anthropic } from '../ai/claudeClient.ts';
import type { StoredPlan } from './snapshotRepository.ts';

export const REMEMBER_TOOL: Anthropic.Tool = {
  name: 'remember',
  description:
    "Replace your notes about this trainee with an updated version. Use it when you learn something lasting: preferences, schedule, what worked or didn't, what to avoid. Pass the complete notes, not a diff.",
  input_schema: {
    type: 'object',
    properties: { notes: { type: 'string', maxLength: COACH_NOTES_MAX } },
    required: ['notes'],
  },
};

const enumOrString = (values: readonly string[]) =>
  values.length > 0 ? { type: 'string', enum: [...values] } : { type: 'string' };

/**
 * The plan-change tool, with the trainee's own item IDs, session IDs and allowed exercises as
 * enums, so the model can only name things that exist and are allowed.
 */
export const proposeTool = (plan: StoredPlan, allowedIds: readonly string[]): Anthropic.Tool => {
  const sessionIds = plan.plan_sessions.map((session) => session.id);
  const itemIds = plan.plan_sessions.flatMap((session) =>
    session.plan_items.map((item) => item.id),
  );
  return {
    name: 'propose_plan_change',
    description:
      "Propose one change to the trainee's plan. It is shown as a card with a before/after view and applies only if they approve. swap_exercise needs item_id and to_exercise_id; adjust_item needs item_id and the new numbers; move_session needs session_id and to_day (1 = Monday, a day without a session); add_deload lightens every main item this week; rebuild_block builds a fresh 4-week block.",
    input_schema: {
      type: 'object',
      properties: {
        kind: { type: 'string', enum: [...PLAN_CHANGE_KINDS] },
        reason: { type: 'string', maxLength: 300 },
        item_id: enumOrString(itemIds),
        session_id: enumOrString(sessionIds),
        to_exercise_id: enumOrString(allowedIds),
        to_day: { type: 'integer', minimum: 1, maximum: 7 },
        sets: { type: 'integer', minimum: 1, maximum: 10 },
        reps: { type: 'integer', minimum: 1, maximum: 50 },
        duration_seconds: { type: 'integer', minimum: 10, maximum: 5400 },
        distance_m: { type: 'integer', minimum: 100, maximum: 42195 },
        rpe_target: { type: 'integer', minimum: 1, maximum: 10 },
      },
      required: ['kind', 'reason'],
    },
  };
};

/** The tool input as a validated plan change and reason, or null when it doesn't parse. */
export const parseProposal = (input: unknown): { change: PlanChange; reason: string } | null => {
  if (typeof input !== 'object' || input === null) return null;
  const raw = input as Record<string, unknown>;
  const reason = typeof raw['reason'] === 'string' ? raw['reason'].trim() : '';
  const change = planChangeSchema.safeParse(raw);
  return change.success && reason !== '' ? { change: change.data, reason } : null;
};
