import { getExercise } from '../catalog/catalog.ts';
import { deloadItem } from '../progression/deload.ts';

import type { PlanDraft } from '../schemas/plan.ts';
import type { EditableItem, EditablePlan, EditableSession, PlanChange } from './planChanges.ts';

/** The prescription a before/after card shows for one item. */
export interface ItemSnapshot {
  exercise_id: string;
  sets: number;
  reps: number | null;
  duration_seconds: number | null;
  distance_m: number | null;
  rpe_target: number;
}

/** One line of a proposal's before/after view. */
export interface PlanChangeDiff {
  session_title: string;
  before_day: number;
  after_day: number;
  before: ItemSnapshot | null;
  after: ItemSnapshot | null;
}

export type PlanChangeResult =
  { ok: true; plan: EditablePlan; diff: PlanChangeDiff[] } | { ok: false; error: string };

const snapshot = (item: EditableItem): ItemSnapshot => ({
  exercise_id: item.exercise_id,
  sets: item.sets,
  reps: item.reps,
  duration_seconds: item.duration_seconds,
  distance_m: item.distance_m,
  rpe_target: item.rpe_target,
});

/** Default amounts when a swap changes how the exercise is measured. */
const DEFAULT_AMOUNT = { reps: 10, time: 45, distance: 1000 } as const;

const findItem = (plan: EditablePlan, itemId: string) => {
  for (const session of plan.sessions) {
    const item = session.items.find((candidate) => candidate.id === itemId);
    if (item) return { session, item };
  }
  return null;
};

const replaceItem = (plan: EditablePlan, itemId: string, next: EditableItem): EditablePlan => ({
  ...plan,
  sessions: plan.sessions.map((session) => ({
    ...session,
    items: session.items.map((item) => (item.id === itemId ? next : item)),
  })),
});

const swap = (plan: EditablePlan, itemId: string, toId: string): PlanChangeResult => {
  const found = findItem(plan, itemId);
  const target = getExercise(toId);
  if (!found) return { ok: false, error: 'item_not_found' };
  if (!target) return { ok: false, error: 'unknown_exercise' };
  const { item, session } = found;
  const original = getExercise(item.exercise_id);
  const sameMeasure = original?.measure === target.measure;
  const next: EditableItem = {
    ...item,
    exercise_id: target.id,
    reps: sameMeasure ? item.reps : target.measure === 'reps' ? DEFAULT_AMOUNT.reps : null,
    duration_seconds: sameMeasure
      ? item.duration_seconds
      : target.measure === 'time'
        ? DEFAULT_AMOUNT.time
        : null,
    distance_m: sameMeasure
      ? item.distance_m
      : target.measure === 'distance'
        ? DEFAULT_AMOUNT.distance
        : null,
    // Lets finalizePlan explain the swap when it protects an injury.
    swapped_from_id: item.exercise_id,
  };
  return {
    ok: true,
    plan: replaceItem(plan, itemId, next),
    diff: [diffLine(session, session, item, next)],
  };
};

const diffLine = (
  before: EditableSession,
  after: EditableSession,
  beforeItem: EditableItem | null,
  afterItem: EditableItem | null,
): PlanChangeDiff => ({
  session_title: before.title,
  before_day: before.day_of_week,
  after_day: after.day_of_week,
  before: beforeItem ? snapshot(beforeItem) : null,
  after: afterItem ? snapshot(afterItem) : null,
});

/**
 * Applies a proposed change to the current plan and describes it as before/after lines. It does
 * not judge safety: the caller always runs the result through the allowlist and validatePlan.
 */
export const applyPlanChange = (plan: EditablePlan, change: PlanChange): PlanChangeResult => {
  switch (change.kind) {
    case 'swap_exercise':
      return swap(plan, change.item_id, change.to_exercise_id);
    case 'adjust_item': {
      const found = findItem(plan, change.item_id);
      if (!found) return { ok: false, error: 'item_not_found' };
      const { item, session } = found;
      const next: EditableItem = {
        ...item,
        sets: change.sets ?? item.sets,
        rpe_target: change.rpe_target ?? item.rpe_target,
        reps: item.reps === null ? null : (change.reps ?? item.reps),
        duration_seconds:
          item.duration_seconds === null
            ? null
            : (change.duration_seconds ?? item.duration_seconds),
        distance_m: item.distance_m === null ? null : (change.distance_m ?? item.distance_m),
      };
      return {
        ok: true,
        plan: replaceItem(plan, item.id, next),
        diff: [diffLine(session, session, item, next)],
      };
    }
    case 'move_session': {
      const session = plan.sessions.find((candidate) => candidate.id === change.session_id);
      if (!session) return { ok: false, error: 'session_not_found' };
      if (
        plan.sessions.some(
          (other) => other.id !== session.id && other.day_of_week === change.to_day,
        )
      ) {
        return { ok: false, error: 'day_taken' };
      }
      const moved = { ...session, day_of_week: change.to_day };
      return {
        ok: true,
        plan: {
          ...plan,
          sessions: plan.sessions.map((candidate) =>
            candidate.id === session.id ? moved : candidate,
          ),
        },
        diff: [diffLine(session, moved, null, null)],
      };
    }
    case 'add_deload': {
      const diff: PlanChangeDiff[] = [];
      const sessions = plan.sessions.map((session) => ({
        ...session,
        items: session.items.map((item) => {
          if (item.section !== 'main') return item;
          const next = { ...item, ...deloadItem(item) };
          diff.push(diffLine(session, session, item, next));
          return next;
        }),
      }));
      return { ok: true, plan: { ...plan, sessions }, diff };
    }
    case 'rebuild_block':
      // A new block comes from the plan pipeline, not from an edit.
      return { ok: true, plan, diff: [] };
  }
};

/** The plan as a draft for validatePlan and finalizePlan. */
export const toPlanDraft = (plan: EditablePlan): PlanDraft => ({
  rationale: plan.rationale,
  sessions: plan.sessions.map((session) => ({
    day_of_week: session.day_of_week,
    title: session.title,
    focus: session.focus,
    items: session.items.map(({ id: _id, ...item }) => item),
  })),
});
