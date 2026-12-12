import { z } from 'zod';

const envSchema = z.object({
  SUPABASE_URL: z.url(),
  SUPABASE_ANON_KEY: z.string().min(1),
  /** Comma-separated origins allowed to call the functions from a browser. */
  ALLOWED_ORIGINS: z.string().default('http://localhost:5173'),
  /** Optional: without it every plan comes from the rule-based planner. */
  ANTHROPIC_API_KEY: z.string().min(1).optional(),
  ANTHROPIC_MODEL: z.string().min(1).default('claude-opus-5-5'),
  /** Injected by Supabase. Read only by `adminClient`, in the cron and webhook functions. */
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  /** Shared secret pg_cron sends to the cron functions. Without it they refuse every call. */
  CRON_SECRET: z.string().min(32).optional(),
  /** Web Push keys (`node scripts/generate-vapid-keys.ts`). Without them no push is sent. */
  VAPID_PUBLIC_KEY: z.string().min(80).optional(),
  VAPID_PRIVATE_KEY: z.string().min(40).optional(),
  VAPID_SUBJECT: z
    .string()
    .regex(/^(mailto:|https:\/\/)/)
    .optional(),
});

export type Env = z.output<typeof envSchema>;

let cached: Env | undefined;

/** Validated configuration. Fails fast, naming the missing variables but never their values. */
export const env = (): Env => {
  if (cached) return cached;
  const result = envSchema.safeParse(Deno.env.toObject());
  if (!result.success) {
    const names = result.error.issues.map((issue) => issue.path.join('.')).join(', ');
    throw new Error(`Invalid function configuration: ${names}`);
  }
  cached = result.data;
  return cached;
};
