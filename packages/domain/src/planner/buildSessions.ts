import { getExercise } from '../catalog/catalog.ts';
import {
  type Pick,
  type PickContext,
  pickFirstAllowed,
  pickForSlot,
  pickPreferred,
} from './chooseExercise.ts';
import { fitToBudget } from './sessionBudget.ts';
import {
  FLOW_TEMPLATES,
  RUN_LADDER,
  RUN_RPE,
  type FlowTemplate,
} from './templates/activityTemplates.ts';
import {
  COOLDOWN_DOSE,
  type DoseContext,
  lightItem,
  measured,
  strengthItem,
  WARMUP_DOSE,
} from './templates/prescriptions.ts';
import { STRENGTH_BLUEPRINTS, type StrengthDay } from './templates/strengthBlueprints.ts';

import type { Exercise } from '../catalog/types.ts';
import type { PlanItemDraft, PlanSessionDraft } from '../schemas/plan.ts';

type SessionBody = Omit<PlanSessionDraft, 'day_of_week'>;

const doseContext = (context: PickContext, pick: Pick): DoseContext => ({
  goal: context.input.goal,
  experience: context.input.experience,
  isConservative: context.input.safety.isConservative,
  isCaution: pick.isCaution,
});

const withSwap = (item: PlanItemDraft, pick: Pick): PlanItemDraft => ({
  ...item,
  swapped_from_id: pick.swappedFrom?.id ?? null,
});

/** Warm-up or cool-down items: the first allowed exercises of the list. */
const lightBlock = (
  ids: readonly string[],
  section: 'warmup' | 'cooldown',
  context: PickContext,
  count: number,
): PlanItemDraft[] => {
  const items: PlanItemDraft[] = [];
  const dose = section === 'warmup' ? WARMUP_DOSE : COOLDOWN_DOSE;
  while (items.length < count) {
    const pick = pickFirstAllowed(ids, context);
    if (!pick) break;
    context.used.add(pick.exercise.id);
    items.push(lightItem(pick.exercise, section, dose, doseContext(context, pick)));
  }
  return items;
};

export const buildStrengthSession = (
  day: StrengthDay,
  context: PickContext,
  rotation: number,
  label: string,
): SessionBody => {
  const blueprint = STRENGTH_BLUEPRINTS[day];
  const main: PlanItemDraft[] = [];
  for (const slot of blueprint.slots) {
    const pick = pickForSlot(slot, context, rotation);
    if (!pick) continue;
    context.used.add(pick.exercise.id);
    main.push(withSwap(strengthItem(pick.exercise, doseContext(context, pick)), pick));
  }
  return {
    title: `${blueprint.title} ${label}`.trim(),
    focus: 'strength',
    items: fitToBudget(
      {
        warmup: lightBlock(blueprint.warmup, 'warmup', context, 2),
        main,
        cooldown: lightBlock(blueprint.cooldown, 'cooldown', context, 2),
      },
      context.input.minutesPerSession,
      3,
    ),
  };
};

export const buildFlowSession = (
  kind: keyof typeof FLOW_TEMPLATES,
  context: PickContext,
): SessionBody => {
  const template: FlowTemplate = FLOW_TEMPLATES[kind];
  const warmup = lightBlock(template.warmup, 'warmup', context, 2);
  const cooldownIds = template.cooldown;
  const main = pickPreferred(template.main, context).map((pick) =>
    withSwap(lightItem(pick.exercise, 'main', template.dose, doseContext(context, pick)), pick),
  );
  return {
    title: template.title,
    focus: kind,
    items: fitToBudget(
      { warmup, main, cooldown: lightBlock(cooldownIds, 'cooldown', context, 2) },
      context.input.minutesPerSession,
      template.minMain,
    ),
  };
};

/** A steady run (or walk) filling the session; later runs in the week step one rung easier. */
export const buildRunSession = (context: PickContext, runIndex: number): SessionBody => {
  const inPool = (id: string) => context.allowlist.pool.some((exercise) => exercise.id === id);
  const ladder = RUN_LADDER.filter(inPool);
  const idealId = ladder[Math.min(runIndex, ladder.length - 1)] ?? 'brisk_walk';
  const safeId =
    ladder.slice(ladder.indexOf(idealId)).find((id) => context.allowlist.allowedIds.has(id)) ??
    'brisk_walk';
  const exercise: Exercise | undefined = getExercise(safeId);
  const warmup = lightBlock(['ankle_rocks', 'arm_circles'], 'warmup', context, 1);
  const cooldown = lightBlock(['hamstring_stretch', 'hip_flexor_stretch'], 'cooldown', context, 1);
  if (!exercise) return { title: 'Walk', focus: 'running', items: [...warmup, ...cooldown] };

  const seconds = Math.min(5400, Math.max(300, context.input.minutesPerSession * 60 - 210));
  const isCaution = context.allowlist.cautionIds.has(exercise.id);
  const main: PlanItemDraft = {
    exercise_id: exercise.id,
    section: 'main',
    sets: 1,
    ...measured(exercise, { reps: 1, seconds: Math.round(seconds / 60) * 60 }),
    rpe_target: Math.min(RUN_RPE[exercise.id] ?? 5, context.input.safety.isConservative ? 5 : 9),
    rest_seconds: 0,
    notes: isCaution ? 'Keep the pace easy and stop if it hurts.' : null,
    swapped_from_id: safeId === idealId ? null : idealId,
  };
  return {
    title: exercise.id === 'brisk_walk' ? 'Brisk walk' : 'Run',
    focus: 'running',
    items: [...warmup, main, ...cooldown],
  };
};
