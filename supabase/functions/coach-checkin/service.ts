import {
  coachOutreach,
  fallbackCheckin,
  isTier,
  OUTREACH_REPEAT_DAYS,
  OUTREACH_TRIGGERS,
  pickOption,
  type WeekReview,
} from '@hayde/domain';

import { createConversationRepository } from '../_shared/coach/conversationRepository.ts';
import { liftHistory, localDate, painReports, periodStats } from '../_shared/coach/facts.ts';
import { factsLine, outreachFallback } from '../_shared/coach/outreachCopy.ts';
import {
  buildCheckinPrompt,
  buildOutreachPrompt,
  COACH_SYSTEM_PROMPT,
} from '../_shared/coach/prompt.ts';
import { buildCoachContext } from '../_shared/coach/snapshot.ts';
import { createSnapshotRepository } from '../_shared/coach/snapshotRepository.ts';
import { logger } from '../_shared/logging/logger.ts';

import type { CoachModel } from '../_shared/coach/coachModel.ts';
import type { AiPurpose } from '../_shared/coach/conversationRepository.ts';
import type { CheckinRepository, DueCheckin, OutreachCandidate } from './repository.ts';
import type { SupabaseClient } from '@supabase/supabase-js';

const DAY_MS = 86_400_000;
const BATCH_SIZE = 50;
/** No new trainee is started after this, so the run ends well inside the time limit. */
const RUN_BUDGET_MS = 50_000;
/** Model calls per run; the rest use the written fallback and the next run catches up. */
const AI_CALLS_PER_RUN = 20;

export interface CheckinServiceDeps {
  /** The service-role client; every query below names the trainee. */
  admin: SupabaseClient;
  repository: CheckinRepository;
  model: CoachModel | null;
  now: () => Date;
}

export interface CheckinRunSummary {
  checkins: number;
  outreach: number;
  failed: number;
}

export const createCheckinService = ({ admin, repository, model, now }: CheckinServiceDeps) => {
  const started = now().getTime();
  const elapsed = () => now().getTime() - started;
  let aiCalls = 0;

  /** The model's text, or the fallback when there is no model, no budget or no usable reply. */
  const write = async (userId: string, purpose: AiPurpose, user: string, fallback: string) => {
    if (!model || aiCalls >= AI_CALLS_PER_RUN) return fallback;
    aiCalls += 1;
    const reply = await model.reply({ system: COACH_SYSTEM_PROMPT, user, maxTokens: 500 });
    await createConversationRepository(admin, userId).logAiRequest(purpose, reply.usage);
    return reply.usage.outcome === 'ok' && reply.text.length > 20 ? reply.text : fallback;
  };

  const checkinOne = async (due: DueCheckin) => {
    const context = await buildCoachContext(
      createSnapshotRepository(admin, due.user_id),
      due.user_id,
      now(),
    );
    const stats = periodStats(context.workouts, new Date(due.week_from), new Date(due.week_to));
    const review: WeekReview = {
      sessionsDone: stats.done,
      sessionsPlanned: context.plan?.plan_sessions.length ?? 0,
      minutes: stats.minutes,
      averageRpe: stats.averageRpe,
      painReports: stats.painReports,
      prs: stats.prs,
      adaptation: { kind: due.kind, progressed: due.progressed, eased: due.eased },
    };
    const facts = factsLine({
      sessions_done: review.sessionsDone,
      sessions_planned: review.sessionsPlanned,
      minutes: review.minutes,
      average_rpe: review.averageRpe ?? 'not logged',
      pain_reports: review.painReports,
      new_prs: review.prs,
      next_week:
        due.kind === 'deload'
          ? 'deload week'
          : `${String(due.progressed)} exercises progress, ${String(due.eased)} ease off`,
    });
    const text = await write(
      due.user_id,
      'coach_checkin',
      buildCheckinPrompt(context.text, facts),
      fallbackCheckin(review),
    );
    const conversation = createConversationRepository(admin, due.user_id);
    const threadId = await conversation.createThread('checkin', due.adaptation_id);
    await conversation.addMessage({ threadId, role: 'coach', kind: 'checkin', content: text });
    // TODO(phase-8): hand the check-in to the send-notifications cron as a push ("Your weekly
    // check-in is ready"), within the trainee's quiet hours, daily cap and "Coach messages" switch.
  };

  /** Asks the coachOutreach rules whether there is something worth saying, and says it. */
  const outreachOne = async (candidate: OutreachCandidate): Promise<boolean> => {
    const at = now();
    const conversation = createConversationRepository(admin, candidate.user_id);
    const [context, sent] = await Promise.all([
      buildCoachContext(createSnapshotRepository(admin, candidate.user_id), candidate.user_id, at),
      conversation.recentOutreach(new Date(at.getTime() - OUTREACH_REPEAT_DAYS * DAY_MS)),
    ]);
    const twoWeeks = context.workouts.filter(
      (w) => Date.parse(w.performed_at) >= at.getTime() - 14 * DAY_MS,
    );
    const lastWeek = periodStats(context.workouts, new Date(at.getTime() - 7 * DAY_MS), at);
    const planned = context.plan?.plan_sessions.length ?? 0;
    const decision = coachOutreach({
      now: at,
      recent: sent.flatMap((message) => {
        const trigger = pickOption(OUTREACH_TRIGGERS, message.trigger);
        return trigger
          ? [{ trigger, key: message.trigger_key ?? '', at: new Date(message.created_at) }]
          : [];
      }),
      painReports: painReports(twoWeeks),
      plannedWeekdays: context.plan?.plan_sessions.map((session) => session.day_of_week) ?? [],
      workoutDays: [...new Set(twoWeeks.map((w) => localDate(w.performed_at, candidate.timezone)))],
      today: candidate.local_date,
      planStart: candidate.block_start,
      lifts: liftHistory(context.workouts, at),
      lastWeek:
        planned > 0
          ? { done: lastWeek.done, planned, hadPain: lastWeek.painReports > 0, prs: lastWeek.prs }
          : null,
    });
    if (!decision || !isTier(context.tier)) return false;

    const text = await write(
      candidate.user_id,
      'coach_outreach',
      buildOutreachPrompt(context.text, decision.trigger, factsLine(decision.facts)),
      outreachFallback(decision),
    );
    const threadId = await conversation.createThread('outreach', null);
    await conversation.addMessage({
      threadId,
      role: 'coach',
      kind: 'outreach',
      content: text,
      trigger: decision.trigger,
      triggerKey: decision.key,
    });
    // TODO(phase-8): hand the message to the send-notifications cron as a push. It must respect
    // the same quiet hours, daily cap and switches as other notifications, plus its own "Coach
    // messages" switch; until then outreach only appears in the Coach tab.
    return true;
  };

  return {
    /** Check-ins for adapted weeks first, then proactive outreach, each within the run budget. */
    runBatch: async (): Promise<CheckinRunSummary> => {
      const summary: CheckinRunSummary = { checkins: 0, outreach: 0, failed: 0 };
      for (const due of await repository.listDueCheckins(BATCH_SIZE)) {
        if (elapsed() > RUN_BUDGET_MS) break;
        try {
          await checkinOne(due);
          summary.checkins += 1;
        } catch (error) {
          summary.failed += 1;
          logger.error('coach_checkin.checkin_failed', { adaptationId: due.adaptation_id, error });
        }
      }
      for (const candidate of await repository.listOutreachCandidates(BATCH_SIZE)) {
        if (elapsed() > RUN_BUDGET_MS) break;
        try {
          if (await outreachOne(candidate)) summary.outreach += 1;
        } catch (error) {
          summary.failed += 1;
          logger.error('coach_checkin.outreach_failed', { error });
        }
      }
      logger.info('coach_checkin.done', { ...summary, aiCalls, elapsedMs: elapsed() });
      return summary;
    },
  };
};
