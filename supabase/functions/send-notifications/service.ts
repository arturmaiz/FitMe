import {
  DEFAULT_NOTIFICATION_PREFS,
  isAllowedPushEndpoint,
  planNotifications,
  renderNotification,
} from '@hayde/domain';
import type {
  NotificationCandidate,
  PlannedNotification,
  RenderedNotification,
} from '@hayde/domain';

import { logger } from '../_shared/logging/logger.ts';

import type { PushResult } from '../_shared/push/webPush.ts';
import type { CandidateRow, NotificationRepository, StoredSubscription } from './repository.ts';

/** Users read per page, and users handled at once within a page. */
const PAGE_SIZE = 200;
const CONCURRENCY = 8;
/** No new page starts after this, so the run ends well inside the function's time limit. */
const RUN_BUDGET_MS = 50_000;

export type SendPush = (
  subscription: StoredSubscription,
  payload: RenderedNotification,
) => Promise<PushResult>;

export interface NotificationServiceDeps {
  repository: NotificationRepository;
  sendPush: SendPush;
  now: () => Date;
}

export interface NotificationRunSummary {
  users: number;
  sent: number;
  failed: number;
  retrying: number;
  devicesRemoved: number;
  /** True when the time budget ran out before every user was seen. */
  isPartial: boolean;
}

type Outcome = 'sent' | 'failed' | 'retrying' | 'none';

export const toCandidate = (row: CandidateRow): NotificationCandidate => ({
  localDate: row.local_date,
  localHour: row.local_hour,
  isoWeekday: row.iso_weekday,
  weekStart: row.week_start,
  prefs: row.prefs ?? DEFAULT_NOTIFICATION_PREFS,
  lastActiveDate: row.last_active_date,
  weekSessions: row.week_sessions,
  weekMinutes: row.week_minutes,
  sentLast24h: row.sent_last_24h,
  sentLast7d: row.sent_last_7d,
  milestone:
    row.milestone_id && row.milestone_kind && row.milestone_threshold !== null
      ? { id: row.milestone_id, kind: row.milestone_kind, threshold: row.milestone_threshold }
      : null,
  renewedPlanId: row.renewed_plan_id,
});

export const createNotificationService = ({
  repository,
  sendPush,
  now,
}: NotificationServiceDeps) => {
  const started = now().getTime();
  const elapsed = () => now().getTime() - started;
  const summary: NotificationRunSummary = {
    users: 0,
    sent: 0,
    failed: 0,
    retrying: 0,
    devicesRemoved: 0,
    isPartial: false,
  };

  /** Sends one claimed message to every device of the user. */
  const deliver = async (userId: string, planned: PlannedNotification): Promise<Outcome> => {
    const payload = renderNotification(planned.message, planned.dedupeKey);
    const devices = await repository.listSubscriptions(userId);
    const results = await Promise.all(
      devices.map(async (device): Promise<PushResult> => {
        // A row that slipped past the database check is never called, only removed.
        if (!isAllowedPushEndpoint(device.endpoint)) return { status: 'gone' };
        try {
          return await sendPush(device, payload);
        } catch {
          // Unusable keys: the browser will register a fresh subscription.
          return { status: 'gone' };
        }
      }),
    );
    const idsWith = (status: PushResult['status']) =>
      devices.filter((_, index) => results[index]?.status === status).map((device) => device.id);
    const gone = idsWith('gone');
    await repository.deleteSubscriptions(gone);
    await repository.markDelivered(idsWith('sent'), now());
    summary.devicesRemoved += gone.length;

    if (results.some((result) => result.status === 'sent')) return 'sent';
    if (results.some((result) => result.status === 'retry')) return 'retrying';
    for (const result of results) {
      if (result.status === 'failed') {
        logger.warn('send_notifications.push_rejected', { userId, code: result.code });
      }
    }
    return 'failed';
  };

  /** Claims the first planned message that was not sent before, then delivers it. */
  const notifyUser = async (row: CandidateRow): Promise<Outcome> => {
    for (const planned of planNotifications(toCandidate(row))) {
      const logId = await repository.claim(row.user_id, planned.kind, planned.dedupeKey);
      if (!logId) continue;
      const outcome = await deliver(row.user_id, planned);
      if (outcome === 'retrying') await repository.release(logId);
      else await repository.finish(logId, outcome === 'sent' ? 'sent' : 'failed');
      return outcome;
    }
    return 'none';
  };

  const runPage = async (rows: readonly CandidateRow[]): Promise<void> => {
    let next = 0;
    const worker = async () => {
      while (next < rows.length) {
        const row = rows[next];
        next += 1;
        if (!row) continue;
        try {
          const outcome = await notifyUser(row);
          if (outcome !== 'none') summary[outcome] += 1;
        } catch (error) {
          summary.failed += 1;
          logger.error('send_notifications.user_failed', { userId: row.user_id, error });
        }
      }
    };
    await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  };

  return {
    /** Walks every user with a device, page by page, within the time budget. */
    runBatch: async (): Promise<NotificationRunSummary> => {
      let after: string | null = null;
      for (;;) {
        if (elapsed() > RUN_BUDGET_MS) {
          summary.isPartial = true;
          break;
        }
        const rows = await repository.listCandidates(after, PAGE_SIZE);
        summary.users += rows.length;
        await runPage(rows);
        const last = rows.at(-1);
        if (!last || rows.length < PAGE_SIZE) break;
        after = last.user_id;
      }
      logger.info('send_notifications.done', { ...summary, elapsedMs: elapsed() });
      return summary;
    },
  };
};
