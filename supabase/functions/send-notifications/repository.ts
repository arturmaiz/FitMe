import { z } from 'zod';

import {
  notificationPrefsSchema,
  type NotificationFacts,
  type NotificationKind,
} from '@hayde/domain';

import type { PushSubscriptionKeys } from '../_shared/push/webPush.ts';
import type { SupabaseClient } from '@supabase/supabase-js';

const DAY_MS = 24 * 60 * 60 * 1000;

const factsRowSchema = z.object({
  user_id: z.uuid(),
  local_hour: z.number().int(),
  local_weekday: z.number().int(),
  local_date: z.string(),
  idle_since: z.string().nullable(),
  week_sessions: z.number().int(),
  week_minutes: z.number().int(),
  milestone_id: z.uuid().nullable(),
  milestone_kind: z.string().nullable(),
  milestone_threshold: z.number().int().nullable(),
  ready_plan_id: z.uuid().nullable(),
  sent_today: z.number().int(),
  recent_keys: z.array(z.string()),
  ...notificationPrefsSchema.shape,
});

const subscriptionSchema = z.object({
  id: z.uuid(),
  endpoint: z.string(),
  p256dh: z.string(),
  auth: z.string(),
});

export interface UserFacts {
  userId: string;
  facts: NotificationFacts;
}

export type StoredSubscription = PushSubscriptionKeys & { id: string };

/** Whole days between two `YYYY-MM-DD` dates. */
const daysBetween = (from: string, to: string): number =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY_MS);

const toFacts = (row: z.output<typeof factsRowSchema>): UserFacts => ({
  userId: row.user_id,
  facts: {
    localHour: row.local_hour,
    localWeekday: row.local_weekday,
    localDate: row.local_date,
    idleSince: row.idle_since,
    idleDays: row.idle_since === null ? null : daysBetween(row.idle_since, row.local_date),
    weekSessions: row.week_sessions,
    weekMinutes: row.week_minutes,
    milestone:
      row.milestone_id && row.milestone_kind && row.milestone_threshold !== null
        ? { id: row.milestone_id, kind: row.milestone_kind, threshold: row.milestone_threshold }
        : null,
    readyPlanId: row.ready_plan_id,
    sentToday: row.sent_today,
    recentKeys: row.recent_keys,
    prefs: notificationPrefsSchema.parse(row),
  },
});

const fail = (operation: string, error: { message: string } | null): never => {
  throw new Error(`${operation} failed: ${error?.message ?? 'no data'}`);
};

/**
 * Data access for the send-notifications cron. It runs with the service-role client, so every
 * query names the user it is about.
 */
export const createNotificationRepository = (client: SupabaseClient) => ({
  listFacts: async (after: string | null, limit: number): Promise<UserFacts[]> => {
    const { data, error } = await client.rpc('notification_facts', {
      p_after: after,
      p_limit: limit,
    });
    return error ? fail('listFacts', error) : z.array(factsRowSchema).parse(data).map(toFacts);
  },

  listSubscriptions: async (userId: string): Promise<StoredSubscription[]> => {
    const { data, error } = await client
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth')
      .eq('user_id', userId)
      .limit(10);
    return error ? fail('listSubscriptions', error) : z.array(subscriptionSchema).parse(data);
  },

  /** Claims a dedupe key before sending. Returns the log id, or null if it was already taken. */
  claim: async (
    userId: string,
    kind: NotificationKind,
    dedupeKey: string,
  ): Promise<string | null> => {
    const { data, error } = await client
      .from('notification_log')
      .upsert(
        { user_id: userId, kind, dedupe_key: dedupeKey },
        { onConflict: 'user_id,dedupe_key', ignoreDuplicates: true },
      )
      .select('id');
    if (error) return fail('claim', error);
    return z.array(z.object({ id: z.uuid() })).parse(data)[0]?.id ?? null;
  },

  markDelivered: async (logId: string, userId: string, delivered: number): Promise<void> => {
    const { error } = await client
      .from('notification_log')
      .update({ delivered })
      .eq('id', logId)
      .eq('user_id', userId);
    if (error) fail('markDelivered', error);
  },

  touchSubscriptions: async (ids: readonly string[], userId: string): Promise<void> => {
    if (ids.length === 0) return;
    const { error } = await client
      .from('push_subscriptions')
      .update({ last_sent_at: new Date().toISOString() })
      .eq('user_id', userId)
      .in('id', ids);
    if (error) fail('touchSubscriptions', error);
  },

  /** Removes subscriptions the push service reported gone (404/410). */
  deleteSubscriptions: async (ids: readonly string[], userId: string): Promise<void> => {
    if (ids.length === 0) return;
    const { error } = await client
      .from('push_subscriptions')
      .delete()
      .eq('user_id', userId)
      .in('id', ids);
    if (error) fail('deleteSubscriptions', error);
  },
});

export type NotificationRepository = ReturnType<typeof createNotificationRepository>;
