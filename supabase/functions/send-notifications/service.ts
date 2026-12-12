import { chooseNotification } from '@hayde/domain';
import type { NotificationChoice } from '@hayde/domain';

import { logger } from '../_shared/logging/logger.ts';

import type { PushResult, PushSubscriptionKeys } from '../_shared/push/webPush.ts';
import type { NotificationRepository, UserFacts } from './repository.ts';
import type { PushMessage } from './templates.ts';

const PAGE_SIZE = 200;
/** No new user is started after this, so the run ends well inside the function's time limit. */
const RUN_BUDGET_MS = 90_000;
/** A nudge is stale after a few hours; a badge or plan can wait a day for an offline device. */
const TTL_SECONDS: Record<NotificationChoice['kind'], number> = {
  inactivity: 4 * 3600,
  weekly_recap: 6 * 3600,
  milestone: 24 * 3600,
  plan_ready: 24 * 3600,
};

export type SendPush = (
  subscription: PushSubscriptionKeys,
  message: PushMessage,
  ttl: number,
) => Promise<PushResult>;

export interface NotificationServiceDeps {
  repository: NotificationRepository;
  sendPush: SendPush;
  render: (choice: NotificationChoice) => PushMessage;
  now: () => Date;
}

export interface NotificationRunSummary {
  users: number;
  sent: number;
  skipped: number;
  removedDevices: number;
  failed: number;
  deferred: number;
}

export const createNotificationService = ({
  repository,
  sendPush,
  render,
  now,
}: NotificationServiceDeps) => {
  const started = now().getTime();
  const elapsed = () => now().getTime() - started;

  /** Claims, sends to every device, and cleans up dead ones. Returns devices removed. */
  const notifyOne = async ({ userId, facts }: UserFacts): Promise<number | null> => {
    const choice = chooseNotification(facts);
    if (!choice) return null;
    const logId = await repository.claim(userId, choice.kind, choice.dedupeKey);
    if (!logId) return null;

    const message = render(choice);
    const subscriptions = await repository.listSubscriptions(userId);
    const results = await Promise.all(
      subscriptions.map(async (subscription) => ({
        id: subscription.id,
        result: await sendPush(subscription, message, TTL_SECONDS[choice.kind]).catch(
          (error: unknown): PushResult => {
            logger.warn('send_notifications.push_error', { userId, error });
            return { status: 'failed', code: 0 };
          },
        ),
      })),
    );

    const sent = results.filter((r) => r.result.status === 'sent').map((r) => r.id);
    const gone = results.filter((r) => r.result.status === 'gone').map((r) => r.id);
    for (const { result } of results) {
      if (result.status === 'failed') {
        logger.warn('send_notifications.push_failed', { userId, code: result.code });
      }
    }
    await Promise.all([
      repository.markDelivered(logId, userId, sent.length),
      repository.touchSubscriptions(sent, userId),
      repository.deleteSubscriptions(gone, userId),
    ]);
    return gone.length;
  };

  return {
    /** Pages through every subscribed user. One failing user never stops the others. */
    run: async (): Promise<NotificationRunSummary> => {
      const summary: NotificationRunSummary = {
        users: 0,
        sent: 0,
        skipped: 0,
        removedDevices: 0,
        failed: 0,
        deferred: 0,
      };
      let after: string | null = null;
      for (;;) {
        const page = await repository.listFacts(after, PAGE_SIZE);
        for (const user of page) {
          summary.users += 1;
          if (elapsed() > RUN_BUDGET_MS) {
            summary.deferred += 1;
            continue;
          }
          try {
            const removed = await notifyOne(user);
            if (removed === null) summary.skipped += 1;
            else {
              summary.sent += 1;
              summary.removedDevices += removed;
            }
          } catch (error) {
            summary.failed += 1;
            logger.error('send_notifications.user_failed', { userId: user.userId, error });
          }
        }
        const last = page.at(-1);
        if (page.length < PAGE_SIZE || !last || elapsed() > RUN_BUDGET_MS) break;
        after = last.userId;
      }
      logger.info('send_notifications.done', { ...summary, elapsedMs: elapsed() });
      return summary;
    },
  };
};
