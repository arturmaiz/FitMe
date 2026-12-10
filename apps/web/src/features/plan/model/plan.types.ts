import type { TableRow } from '@shared/types/db';

export type PlanItem = TableRow<'plan_items'>;
export type PlanJob = TableRow<'plan_jobs'>;
export type PlanAdaptation = TableRow<'plan_adaptations'>;

export interface PlanSession extends TableRow<'plan_sessions'> {
  /** In the order they are done. */
  items: PlanItem[];
}

export interface ActivePlan extends TableRow<'plans'> {
  /** Monday first. */
  sessions: PlanSession[];
  /** What the weekly adaptation changed for the current week; null in week 1. */
  adaptation: PlanAdaptation | null;
}

export type PlanRequestReason = 'onboarding' | 'manual' | 'injury_change' | 'goal_change';
