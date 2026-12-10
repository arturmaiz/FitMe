import { z } from 'zod';

/**
 * Validated client environment. Only VITE_* variables are exposed to the browser, so nothing
 * secret may ever be added here. Supabase values become required in Phase 3.
 */
const envSchema = z.object({
  MODE: z.string(),
  DEV: z.boolean(),
  PROD: z.boolean(),
  VITE_SUPABASE_URL: z.url().optional(),
  VITE_SUPABASE_PUBLISHABLE_KEY: z.string().min(1).optional(),
  VITE_TURNSTILE_SITE_KEY: z.string().min(1).optional(),
  VITE_VAPID_PUBLIC_KEY: z.string().min(1).optional(),
  VITE_STRIPE_PUBLISHABLE_KEY: z.string().min(1).optional(),
});

const emptyToUndefined = (record: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(Object.entries(record).filter(([, value]) => value !== ''));

const parsed = envSchema.safeParse(emptyToUndefined(import.meta.env));

if (!parsed.success) {
  throw new Error(`Invalid environment configuration:\n${z.prettifyError(parsed.error)}`);
}

export const env = parsed.data;
