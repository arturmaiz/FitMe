import {
  computeTargets,
  type EditablePlan,
  EXERCISES,
  getExercise,
  hasFeature,
  isTier,
  NUTRITION_DIRECTIONS,
  pickOption,
  PRIMARY_GOALS,
  SEXES,
  summarizeIntake,
  type Tier,
} from '@hayde/domain';

import { untrusted } from '../ai/untrustedInput.ts';
import { liftHistory, localDate, painReports, periodStats } from './facts.ts';

import type { SnapshotRepository, StoredPlan, StoredWorkout } from './snapshotRepository.ts';

const DAY_MS = 86_400_000;
const WEEKDAYS = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export interface CoachContext {
  userId: string;
  tier: Tier;
  timezone: string;
  today: string;
  plan: StoredPlan | null;
  workouts: StoredWorkout[];
  notes: string;
  /** The snapshot as prompt text. User-written parts are wrapped as untrusted. */
  text: string;
}

const nameOf = (id: string) => getExercise(id)?.name ?? id;

const amount = (item: {
  reps: number | null;
  duration_seconds: number | null;
  distance_m: number | null;
}) =>
  item.reps !== null
    ? `${String(item.reps)} reps`
    : item.duration_seconds !== null
      ? `${String(item.duration_seconds)} s`
      : `${String(item.distance_m)} m`;

/** The active plan as the coach edits it: sessions in weekday order, items in position order. */
export const toEditablePlan = (plan: StoredPlan): EditablePlan => ({
  rationale: plan.rationale,
  sessions: [...plan.plan_sessions]
    .sort((a, b) => a.day_of_week - b.day_of_week)
    .map(({ plan_items: items, estimated_minutes: _minutes, ...session }) => ({
      ...session,
      items: [...items]
        .sort((a, b) => a.position - b.position)
        .map(({ position: _p, ...item }) => item),
    })),
});

const describePlan = (plan: StoredPlan | null): string[] => {
  if (!plan) return ['Plan: none yet.'];
  const lines = [`Plan: week ${String(plan.week_index)} of 4, started ${plan.block_start}.`];
  for (const session of toEditablePlan(plan).sessions) {
    lines.push(
      `- session ${session.id} on ${WEEKDAYS[session.day_of_week] ?? '?'} (day ${String(session.day_of_week)}): ${session.title}`,
    );
    for (const item of session.items) {
      lines.push(
        `  - item ${item.id}: ${nameOf(item.exercise_id)} [${item.exercise_id}], ${item.section}, ${String(item.sets)} x ${amount(item)} at RPE ${String(item.rpe_target)}`,
      );
    }
  }
  return lines;
};

/**
 * Builds the coach's context snapshot from the trainee's data: profile, injuries, goal, the plan
 * with item IDs (for proposals), the last two weeks of training, pain, lift trends, nutrition
 * (premium, when tracked) and the coach's own notes.
 */
export const buildCoachContext = async (
  repository: SnapshotRepository,
  userId: string,
  now: Date,
): Promise<CoachContext> => {
  const [profile, conditions, goal, plan, workouts, settings, notes, storedTier] =
    await Promise.all([
      repository.getProfile(),
      repository.getConditions(),
      repository.getGoal(),
      repository.getActivePlan(),
      repository.getWorkoutsSince(new Date(now.getTime() - 35 * DAY_MS)),
      repository.getNutritionSettings(),
      repository.getNotes(),
      repository.getTier(),
    ]);
  const tier: Tier = isTier(storedTier) ? storedTier : 'free';
  const timezone = profile.timezone;
  const today = localDate(now, timezone);
  const twoWeeks = new Date(now.getTime() - 14 * DAY_MS);
  const recent = workouts.filter(
    (workout) => Date.parse(workout.performed_at) >= twoWeeks.getTime(),
  );
  const week = periodStats(workouts, new Date(now.getTime() - 7 * DAY_MS), now);
  const age = profile.birth_year === null ? null : now.getUTCFullYear() - profile.birth_year;

  const lines = [
    `Today: ${today} (${timezone}). Tier: ${tier}.`,
    `Trainee: ${age === null ? 'age unknown' : `${String(age)} years`}, ${profile.sex ?? 'sex not given'}, ${profile.height_cm ?? '?'} cm, ${profile.weight_kg ?? '?'} kg, ${profile.experience_level ?? 'beginner'}.`,
    goal
      ? `Goal: ${goal.primary_goal}, ${String(goal.days_per_week)} days a week, ${String(goal.minutes_per_session)} minutes a session.`
      : 'Goal: not set.',
    conditions.length > 0
      ? `Active injuries: ${conditions.map((c) => `${c.body_region} (${c.side}, severity ${String(c.severity)} of 3)`).join(', ')}.`
      : 'Active injuries: none.',
    ...conditions.flatMap((c, index) =>
      c.notes ? [untrusted(`injury note ${String(index + 1)}`, c.notes, 300)] : [],
    ),
    ...describePlan(plan),
    `Last 7 days: ${String(week.done)} workouts, ${String(week.minutes)} minutes, average RPE ${week.averageRpe ?? 'not logged'}, ${String(week.prs)} new PRs, ${String(week.painReports)} pain reports.`,
    'Workouts in the last 14 days:',
    ...recent
      .slice(0, 20)
      .map(
        (w) =>
          `- ${localDate(w.performed_at, timezone)}: ${w.title} (${w.activity}), ${w.duration_minutes ?? '?'} min, RPE ${w.rpe ?? '?'}${w.pain_flag || w.set_logs.some((s) => s.pain_flag) ? ', pain reported' : ''}`,
      ),
  ];
  const pain = painReports(recent);
  if (pain.length > 0)
    lines.push(`Pain reports by region (14 days): ${pain.map((p) => p.region).join(', ')}.`);
  for (const lift of liftHistory(workouts, now)) {
    lines.push(
      `Lift trend ${nameOf(lift.exerciseId)}: weekly best e1RM ${lift.weeklyBest.map((v) => v.toFixed(1)).join(' → ')} kg.`,
    );
  }

  if (settings?.is_enabled && hasFeature(tier, 'nutrition_advanced')) {
    const since = localDate(new Date(now.getTime() - 7 * DAY_MS), timezone);
    const logs = await repository.getFoodLogsSince(since);
    const targets = computeTargets({
      profile: {
        sex: pickOption(SEXES, profile.sex),
        birthYear: profile.birth_year,
        heightCm: profile.height_cm,
        weightKg: profile.weight_kg,
      },
      goal: pickOption(PRIMARY_GOALS, goal?.primary_goal),
      trainingDaysPerWeek: goal?.days_per_week ?? 0,
      minutesPerSession: goal?.minutes_per_session ?? 0,
      currentYear: now.getUTCFullYear(),
      direction: pickOption(NUTRITION_DIRECTIONS, settings.direction),
      paceKgPerWeek: settings.pace_kg_per_week,
      overrides: {
        kcal: settings.kcal_override,
        protein_g: settings.protein_override_g,
        carbs_g: settings.carbs_override_g,
        fat_g: settings.fat_override_g,
      },
    });
    const days = [...new Set(logs.map((log) => log.logged_on))].map((day) => {
      const entries = logs.filter((log) => log.logged_on === day);
      const sum = (pick: (log: (typeof entries)[number]) => number) =>
        entries.reduce((total, log) => total + pick(log), 0);
      return {
        day,
        hasLogs: true,
        kcal: sum((l) => l.kcal),
        protein_g: sum((l) => l.protein_g),
        carbs_g: sum((l) => l.carbs_g),
        fat_g: sum((l) => l.fat_g),
        target: targets,
      };
    });
    const summary = summarizeIntake(days);
    lines.push(
      `Nutrition (last 7 days): logged ${String(summary.loggedDays)} days, average ${String(summary.average.kcal)} kcal and ${String(summary.average.protein_g)} g protein against targets of ${String(targets.kcal)} kcal and ${String(targets.protein_g)} g (${targets.direction}, ${String(targets.paceKgPerWeek)} kg/week); protein target reached on ${String(summary.proteinDays)} days.`,
    );
  } else {
    lines.push('Nutrition: not tracked (do not bring up calories unless the trainee does).');
  }
  lines.push(notes ? untrusted('coach notes', notes, 600) : 'Coach notes: none yet.');

  return { userId, tier, timezone, today, plan, workouts, notes, text: lines.join('\n') };
};

/** Compact catalog reference for the system prompt: id, name and how it is measured. */
export const CATALOG_LINES = EXERCISES.map(
  (exercise) => `${exercise.id} | ${exercise.name} | ${exercise.measure}`,
).join('\n');
