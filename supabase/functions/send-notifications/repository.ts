import { z } from 'zod';

import { MILESTONE_KINDS, NOTIFICATION_KINDS, notificationPrefsSchema } from '@hayde/domain';
import type { NotificationKind } from '@hayde/domain';

import type { SupabaseClient } from '@supabase/supabase-js';

const candidateSchema = z.object({
  user_id: z.uuid(),
  local_date: z.iso.date(),
  local_hour: z.number().int().min(0).max(23),
  iso_weekday: z.number().int().min(1).max(7),
  week_start: z.iso.date(),
  /** Null when the user never saved preferences: the defaults apply. */
  prefs: notificationPrefsSchema.nullable(),
  last_active_date: z.iso.date().nullable(),
  week_sessions: z.number().int(),
  week_minutes: z.number().int(),
  sent_last_24h: z.number().int(),
  sent_last_7d: z.number().int(),
  milestone_id: z.uuid().nullable(),
  milestone_kind: z.enum(MILESTONE_KINDS).nullable(),
  milestone_threshold: z.number().int().nullable(),
  renewed_plan_id: z.uuid().nullable(),
});
export type CandidateRow = z.output<typeof candidateSchema>;

const subscriptionSchema = z.object({
  id: z.uuid(),
  endpoint: z.string(),
  p256dh: z.string(),
  auth: z.string(),
});
export type StoredSubscription = z.output<typeof subscriptionSchema>;

const fail = (operation: string, error: { message: string } | null): never => {
  throw new Error(`${operation} failed: ${error?.message ?? 'no data'}`);
};

/**
 * Data access for the send-notifications cron. It runs with the service-role client, so every
 * query names the user (or the row) it is about.
 */
export const createNotificationRepository = (client: SupabaseClient) => ({
  /** One page of users with a device, after `after` in user-id order. */
  listCandidates: async (after: string | null, limit: number): Promise<CandidateRow[]> => {
    const { data, error } = await client.rpc('notification_candidates', {
      p_after: after,
      p_limit: limit,
    });
    return error ? fail('listCandidates', error) : z.array(candidateSchema).parse(data);
  },

  /** Records the message before sending it; null when it was already claimed (a duplicate). */
  claim: async (
    userId: string,
    kind: NotificationKind,
    dedupeKey: string,
  ): Promise<string | null> => {
    const { data, error } = await client
      .from('notification_log')
      .upsert(
        { user_id: userId, kind: z.enum(NOTIFICATION_KINDS).parse(kind), dedupe_key: dedupeKey },
        { onConflict: 'user_id,dedupe_key', ignoreDuplicates: true },
      )
      .select('id');
    if (error) return fail('claim', error);
    return z.array(z.object({ id: z.uuid() })).parse(data)[0]?.id ?? null;
  },

  finish: async (logId: string, status: 'sent' | 'failed'): Promise<void> => {
    const { error } = await client.from('notification_log').update({ status }).eq('id', logId);
    if (error) fail('finish', error);
  },

  /** Frees a claim whose every attempt failed transiently, so a later run can try again. */
  release: async (logId: string): Promise<void> => {
    const { error } = await client.from('notification_log').delete().eq('id', logId);
    if (error) fail('release', error);
  },

  listSubscriptions: async (userId: string): Promise<StoredSubscription[]> => {
    const { data, error } = await client
      .from('push_subscriptions')
      .select('id, endpoint, p256dh, auth')
      .eq('user_id', userId)
      .limit(10);
    return error ? fail('listSubscriptions', error) : z.array(subscriptionSchema).parse(data);
  },

  markDelivered: async (ids: readonly string[], at: Date): Promise<void> => {
    if (ids.length === 0) return;
    const { error } = await client
      .from('push_subscriptions')
      .update({ last_success_at: at.toISOString() })
      .in('id', ids);
    if (error) fail('markDelivered', error);
  },

  /** Removes subscriptions the push service reported gone (404/410) or that are unusable. */
  deleteSubscriptions: async (ids: readonly string[]): Promise<void> => {
    if (ids.length === 0) return;
    const { error } = await client.from('push_subscriptions').delete().in('id', ids);
    if (error) fail('deleteSubscriptions', error);
  },
});

export type NotificationRepository = ReturnType<typeof createNotificationRepository>;
