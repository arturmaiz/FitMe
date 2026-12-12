import { z } from 'zod';

import { ACTIVITIES, BODY_REGIONS } from './constants.ts';

/** Where an item sits in a session. */
export const PLAN_SECTIONS = ['warmup', 'main', 'cooldown'] as const;
export type PlanSection = (typeof PLAN_SECTIONS)[number];

/** Who designed a plan: Claude (premium) or the deterministic rule-based planner. */
export const PLAN_SOURCES = ['ai', 'rules'] as const;
export type PlanSource = (typeof PLAN_SOURCES)[number];

/** ISO weekdays: 1 = Monday … 7 = Sunday. */
export const WEEKDAYS = [1, 2, 3, 4, 5, 6, 7] as const;
export type Weekday = (typeof WEEKDAYS)[number];

/** Every plan keeps at least one rest day, so a week never holds more than six sessions. */
export const MAX_SESSIONS_PER_WEEK = 6;

/** A plan covers a training block of this many weeks before a fresh one is built. */
export const PLAN_BLOCK_WEEKS = 4;

const exerciseId = z.string().regex(/^[a-z0-9_]{2,80}$/);

/** One prescribed exercise. Exactly one of reps, duration or distance matches its measure. */
export const planItemSchema = z.object({
  exercise_id: exerciseId,
  section: z.enum(PLAN_SECTIONS),
  sets: z.number().int().min(1).max(10),
  reps: z.number().int().min(1).max(50).nullable(),
  duration_seconds: z.number().int().min(10).max(5400).nullable(),
  distance_m: z.number().int().min(100).max(42195).nullable(),
  rpe_target: z.number().int().min(1).max(10),
  rest_seconds: z.number().int().min(0).max(600),
  notes: z.string().trim().max(200).nullable(),
  /** The exercise this one replaces to protect an injury, if any. */
  swapped_from_id: exerciseId.nullable(),
});

export const planSessionSchema = z.object({
  day_of_week: z.number().int().min(1).max(7),
  title: z.string().trim().min(1).max(60),
  focus: z.enum(ACTIVITIES),
  items: z.array(planItemSchema).min(1).max(20),
});

/** A week of training as a planner (AI or rules) designs it. */
export const planDraftSchema = z.object({
  rationale: z.string().trim().min(1).max(800),
  sessions: z.array(planSessionSchema).min(1).max(MAX_SESSIONS_PER_WEEK),
});

export type PlanItemDraft = z.output<typeof planItemSchema>;
export type PlanSessionDraft = z.output<typeof planSessionSchema>;
export type PlanDraft = z.output<typeof planDraftSchema>;

/** A validated plan, annotated by the server and ready to save with `save_generated_plan()`. */
export const finalPlanItemSchema = planItemSchema.extend({
  /** Injured regions the swap protects; drives "protects your knee". */
  protects: z.array(z.enum(BODY_REGIONS)),
});

export const finalPlanSessionSchema = planSessionSchema.extend({
  estimated_minutes: z.number().int().min(1).max(300),
  items: z.array(finalPlanItemSchema).min(1).max(20),
});

export const finalPlanSchema = z.object({
  source: z.enum(PLAN_SOURCES),
  rationale: z.string().trim().min(1).max(800),
  is_conservative: z.boolean(),
  sessions: z.array(finalPlanSessionSchema).min(1).max(MAX_SESSIONS_PER_WEEK),
});

export type FinalPlanItem = z.output<typeof finalPlanItemSchema>;
export type FinalPlanSession = z.output<typeof finalPlanSessionSchema>;
export type FinalPlan = z.output<typeof finalPlanSchema>;

/**
 * Stages of a plan-generation job, in order. The Edge Function reports them and the loader
 * narrates them; the wording lives in i18n under `plan.stage.<stage>`.
 */
export const PLAN_JOB_STAGES = [
  'queued',
  'analyzing',
  'protecting',
  'selecting',
  'balancing',
  'saving',
  'done',
] as const;
export type PlanJobStage = (typeof PLAN_JOB_STAGES)[number];

export const PLAN_JOB_STATUSES = ['queued', 'running', 'done', 'failed'] as const;
export type PlanJobStatus = (typeof PLAN_JOB_STATUSES)[number];

/**
 * Why a plan was (re)built. `block_renewal` comes only from the `adapt-plans` cron; `coach` from
 * a rebuild the trainee approved in a coach proposal.
 */
export const PLAN_JOB_REASONS = [
  'onboarding',
  'manual',
  'injury_change',
  'goal_change',
  'block_renewal',
  'coach',
] as const;
export type PlanJobReason = (typeof PLAN_JOB_REASONS)[number];

/** Request body of the `generate-plan` Edge Function. */
export const generatePlanRequestSchema = z.object({
  /** Why the plan is being (re)built; only for logs and analytics. */
  reason: z.enum(['onboarding', 'manual', 'injury_change', 'goal_change']),
});
export type GeneratePlanRequest = z.output<typeof generatePlanRequestSchema>;
