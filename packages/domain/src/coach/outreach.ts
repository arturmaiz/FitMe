import type { BodyRegion } from '../schemas/constants.ts';

/** Why the coach reaches out on its own. */
export const OUTREACH_TRIGGERS = [
  'repeated_pain',
  'missed_sessions',
  'stalled_lift',
  'strong_week',
] as const;
export type OutreachTrigger = (typeof OUTREACH_TRIGGERS)[number];

/** At most one proactive message in this many hours. */
export const OUTREACH_COOLDOWN_HOURS = 72;
/** The same trigger about the same thing (a region, a lift) waits this long before repeating. */
export const OUTREACH_REPEAT_DAYS = 14;
/** Pain reports in one region within the window that count as "repeated". */
const PAIN_REPEATS = 2;
const PAIN_WINDOW_DAYS = 14;
/** Planned sessions missed in a row before the coach checks in. */
const MISSED_IN_A_ROW = 2;
/** Weeks of e1RM history without a gain that count as a stall. */
const STALL_WEEKS = 3;

export interface OutreachInput {
  now: Date;
  /** Recent proactive messages, newest first. */
  recent: readonly { trigger: OutreachTrigger; key: string; at: Date }[];
  /** One entry per pain report in the last two weeks, by the region its exercise loads. */
  painReports: readonly { region: BodyRegion; at: Date }[];
  /** ISO weekdays (1 = Monday) with a planned session. */
  plannedWeekdays: readonly number[];
  /** Local ISO dates with a workout in the last 14 days, and today's local date. */
  workoutDays: readonly string[];
  today: string;
  /** The first day of the current plan; days before it can't be missed sessions. */
  planStart: string | null;
  /** Best estimated 1RM per week for lifts trained every week, oldest week first. */
  lifts: readonly { exerciseId: string; weeklyBest: readonly number[] }[];
  /** The week that just ended, if the trainee had a plan. */
  lastWeek: { done: number; planned: number; hadPain: boolean; prs: number } | null;
}

export interface OutreachDecision {
  trigger: OutreachTrigger;
  /** What the trigger is about ("knee", an exercise ID, a date), for de-duplication. */
  key: string;
  facts: Record<string, string | number>;
}

const DAY_MS = 86_400_000;

const isoWeekdayOf = (isoDate: string): number => {
  const day = new Date(`${isoDate}T00:00:00Z`).getUTCDay();
  return day === 0 ? 7 : day;
};

const addDaysIso = (isoDate: string, days: number): string =>
  new Date(Date.parse(`${isoDate}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);

const repeatedPain = (input: OutreachInput): OutreachDecision | null => {
  const since = input.now.getTime() - PAIN_WINDOW_DAYS * DAY_MS;
  const counts = new Map<BodyRegion, number>();
  for (const report of input.painReports) {
    if (report.at.getTime() >= since)
      counts.set(report.region, (counts.get(report.region) ?? 0) + 1);
  }
  const [region, count] = [...counts].sort((a, b) => b[1] - a[1])[0] ?? [];
  return region && count !== undefined && count >= PAIN_REPEATS
    ? { trigger: 'repeated_pain', key: region, facts: { region, reports: count } }
    : null;
};

/** Planned sessions missed in a row, counting back from yesterday over the last two weeks. */
const missedSessions = (input: OutreachInput): OutreachDecision | null => {
  if (input.plannedWeekdays.length === 0) return null;
  const trained = new Set(input.workoutDays);
  let missed = 0;
  let lastMissed = '';
  for (let back = 1; back <= 14; back += 1) {
    const date = addDaysIso(input.today, -back);
    if (trained.has(date) || (input.planStart !== null && date < input.planStart)) break;
    if (input.plannedWeekdays.includes(isoWeekdayOf(date))) {
      missed += 1;
      lastMissed ||= date;
    }
  }
  return missed >= MISSED_IN_A_ROW
    ? { trigger: 'missed_sessions', key: lastMissed, facts: { missed } }
    : null;
};

const stalledLift = (input: OutreachInput): OutreachDecision | null => {
  for (const lift of input.lifts) {
    const weeks = lift.weeklyBest.slice(-(STALL_WEEKS + 1));
    const [baseline, ...later] = weeks;
    if (baseline === undefined || later.length < STALL_WEEKS) continue;
    if (later.every((best) => best <= baseline)) {
      return {
        trigger: 'stalled_lift',
        key: lift.exerciseId,
        facts: { exercise_id: lift.exerciseId, weeks: STALL_WEEKS, best_kg: Math.round(baseline) },
      };
    }
  }
  return null;
};

const strongWeek = (input: OutreachInput): OutreachDecision | null => {
  const week = input.lastWeek;
  if (!week || week.planned === 0 || week.hadPain) return null;
  if (week.done < week.planned && week.prs === 0) return null;
  return {
    trigger: 'strong_week',
    key: input.today,
    facts: { done: week.done, planned: week.planned, prs: week.prs },
  };
};

/**
 * Decides whether the coach should reach out, and why. Pain comes first, then missed sessions,
 * a stalled lift, and finally a strong week to celebrate. Returns null during the cooldown or
 * when the same thing was raised recently.
 */
export const coachOutreach = (input: OutreachInput): OutreachDecision | null => {
  const latest = input.recent[0];
  if (latest && input.now.getTime() - latest.at.getTime() < OUTREACH_COOLDOWN_HOURS * 3_600_000) {
    return null;
  }
  const repeatSince = input.now.getTime() - OUTREACH_REPEAT_DAYS * DAY_MS;
  const isFresh = (decision: OutreachDecision) =>
    !input.recent.some(
      (sent) =>
        sent.trigger === decision.trigger &&
        sent.key === decision.key &&
        sent.at.getTime() >= repeatSince,
    );
  for (const check of [repeatedPain, missedSessions, stalledLift, strongWeek]) {
    const decision = check(input);
    if (decision && isFresh(decision)) return decision;
  }
  return null;
};
