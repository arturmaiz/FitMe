import { requireCronSecret } from '../_shared/auth/requireCronSecret.ts';
import { env } from '../_shared/config/env.ts';
import { createAdminClient } from '../_shared/db/adminClient.ts';
import { json } from '../_shared/http/responses.ts';
import { logger } from '../_shared/logging/logger.ts';
import { sendPush, type VapidKeys } from '../_shared/push/webPush.ts';
import { createNotificationRepository } from './repository.ts';
import { createNotificationService } from './service.ts';
import { renderMessage } from './templates.ts';

/**
 * POST /send-notifications, called hourly by pg_cron with the cron secret. Sends each subscribed
 * user at most one message, chosen by the domain rules in their local time.
 */
export const handler = async (
  request: Request,
  cors: Record<string, string>,
): Promise<Response> => {
  requireCronSecret(request);
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = env();
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY || !VAPID_SUBJECT) {
    logger.warn('send_notifications.vapid_not_configured', {});
    return json({ skipped: 'vapid_not_configured' }, 200, cors);
  }
  const keys: VapidKeys = {
    publicKey: VAPID_PUBLIC_KEY,
    privateKey: VAPID_PRIVATE_KEY,
    subject: VAPID_SUBJECT,
  };

  const service = createNotificationService({
    repository: createNotificationRepository(createAdminClient()),
    sendPush: (subscription, message, ttl) =>
      sendPush(subscription, message, keys, {
        ttl,
        urgency: 'normal',
        topic: message.tag.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 32),
      }),
    render: renderMessage,
    now: () => new Date(),
  });
  return json(await service.run(), 200, cors);
};
