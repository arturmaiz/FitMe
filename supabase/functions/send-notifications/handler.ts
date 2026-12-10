import { requireCronSecret } from '../_shared/auth/requireCronSecret.ts';
import { env } from '../_shared/config/env.ts';
import { createAdminClient } from '../_shared/db/adminClient.ts';
import { json } from '../_shared/http/responses.ts';
import { logger } from '../_shared/logging/logger.ts';
import { sendWebPush, type VapidKeys } from '../_shared/push/webPush.ts';
import { createNotificationRepository } from './repository.ts';
import { createNotificationService } from './service.ts';

const vapidKeys = (): VapidKeys | null => {
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = env();
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY || !VAPID_SUBJECT) return null;
  return { publicKey: VAPID_PUBLIC_KEY, privateKey: VAPID_PRIVATE_KEY, subject: VAPID_SUBJECT };
};

/**
 * POST /send-notifications, called hourly by pg_cron with the cron secret. Sends each user with a
 * device at most one notification, chosen by the domain rules for their local hour.
 */
export const handler = async (
  request: Request,
  cors: Record<string, string>,
): Promise<Response> => {
  requireCronSecret(request);
  const keys = vapidKeys();
  if (!keys) {
    logger.warn('send_notifications.not_configured');
    return json({ skipped: 'vapid_not_configured' }, 200, cors);
  }
  const now = () => new Date();
  const service = createNotificationService({
    repository: createNotificationRepository(createAdminClient()),
    sendPush: (subscription, payload) => sendWebPush(subscription, payload, keys, now()),
    now,
  });
  return json(await service.runBatch(), 200, cors);
};
