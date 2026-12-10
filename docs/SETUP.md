# Setup

## 1. Frontend environment

Copy the example file and fill in your Supabase project values (Project Settings → API):

```bash
cp .env.example apps/web/.env.local
```

```
VITE_SUPABASE_URL=https://<project-ref>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

The publishable key is safe in the browser: every table is protected by row-level security.
Never put the secret or service-role key in a `VITE_*` variable.

## 2. Database schema

Migrations live in `supabase/migrations/` and are applied in filename order. Either:

**Supabase CLI (recommended)**

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npm run db:push
```

**or the dashboard:** open SQL Editor and run each file in `supabase/migrations/` in order.

After a schema change, regenerate the TypeScript types:

```bash
SUPABASE_PROJECT_REF=<project-ref> npm run db:types
```

## 3. Auth settings (Supabase dashboard → Authentication → URL Configuration)

- **Site URL:** `http://localhost:5173` for development (your production URL later).
- **Redirect URLs:** add `http://localhost:5173/**`.

Email confirmation is on by default, so new accounts must click the link in the confirmation
email before signing in. The built-in email sender is heavily rate-limited; set up custom SMTP
(Authentication → SMTP Settings) before inviting real users.

## 4. Run locally

```bash
npm install
npm run dev
```

## 5. Edge Functions (plan generation)

Plans are built by the `generate-plan` Edge Function. Deploy it and set its secrets:

```bash
npx supabase functions deploy generate-plan
npx supabase secrets set ALLOWED_ORIGINS=http://localhost:5173,https://<your-production-url>
npx supabase secrets set ANTHROPIC_API_KEY=<key>
```

`ANTHROPIC_API_KEY` is optional. Without it, every plan comes from the rule-based planner.
`ANTHROPIC_MODEL` overrides the default model. AI plans are a Premium feature. Until billing ships,
grant Premium to a test account in the SQL Editor:

```sql
insert into public.entitlements (user_id, tier) values ('<user-uuid>', 'premium')
on conflict (user_id) do update set tier = excluded.tier;
```

`plan_jobs` is added to the `supabase_realtime` publication by its migration, so no dashboard
step is needed for the live progress screen.

## 6. Weekly plan updates (`adapt-plans` cron)

Plans adapt every week on their own: `pg_cron` calls the `adapt-plans` Edge Function every 15
minutes, and it moves on every plan whose week has ended in its owner's timezone. The function is
not called by users, so it skips JWT verification and checks a shared secret instead.

1. Generate a secret (at least 32 characters) and give it to the function:

   ```bash
   openssl rand -hex 32
   npx supabase secrets set CRON_SECRET=<the secret>
   npx supabase functions deploy adapt-plans
   ```

2. Store the project URL and the same secret in Vault (SQL Editor), so the cron job can call the
   function without the secret ever living in a migration:

   ```sql
   select vault.create_secret('https://<project-ref>.supabase.co', 'project_url');
   select vault.create_secret('<the secret>', 'cron_secret');
   ```

Until both Vault secrets exist, the job logs a warning and does nothing. Check runs under
Integrations → Cron in the dashboard, and the function's logs for the `adapt_plans.done` summary.
`SUPABASE_SERVICE_ROLE_KEY` is injected by Supabase; never set it anywhere else.

## 7. Push notifications (`send-notifications` cron)

`pg_cron` calls `send-notifications` hourly (a few minutes past the hour) with the same Vault
secrets as step 6. It needs a VAPID key pair:

```bash
npm run vapid:keys
```

- Put the **public** key in `apps/web/.env.local` as `VITE_VAPID_PUBLIC_KEY` (and in your hosting
  provider's build variables), and set it as a function secret too.
- The **private** key goes only into the function secrets. Never commit it or put it in a `VITE_*`
  variable.

```bash
npx supabase secrets set VAPID_PUBLIC_KEY=<public> VAPID_PRIVATE_KEY=<private> VAPID_SUBJECT=mailto:<you@your-domain>
npx supabase functions deploy send-notifications
```

Without the three secrets the function logs `send_notifications.not_configured` and sends
nothing; without `VITE_VAPID_PUBLIC_KEY` the settings card says notifications aren't available.
Rotating the keys orphans every device: they re-subscribe the next time the app opens.

The service worker is only registered in production builds, so try push with
`npm run build && npm run preview`. On iPhone and iPad, Web Push needs iOS 16.4+ and the app added
to the Home Screen; the Profile page walks users through that.

## What the schema contains

| Table                | Purpose                                                             |
| -------------------- | ------------------------------------------------------------------- |
| `profiles`           | One per user, created by a trigger on sign-up                       |
| `health_conditions`  | Injuries; inserts require `profiles.health_consent_at`              |
| `goals`              | Primary goal, schedule, equipment and activities                    |
| `workout_logs`       | Completed workouts                                                  |
| `set_logs`           | Sets of a workout; saved atomically with `save_workout_log()`       |
| `body_metrics`       | Body weight and body fat, one entry per day                         |
| `exercises`          | The exercise catalog, generated from `packages/domain`              |
| `entitlements`       | Tier per user (`free` unless a row says otherwise)                  |
| `plans`              | Training plans; one active per user, older ones archived            |
| `plan_sessions`      | Weekly sessions of a plan                                           |
| `plan_items`         | Exercises of a session, with the regions a swap protects            |
| `plan_jobs`          | Plan generation jobs; streamed to the client over Realtime          |
| `plan_adaptations`   | What each weekly update changed (progressed, eased, deload)         |
| `ai_requests`        | AI usage log, used for quotas                                       |
| `push_subscriptions` | Web Push devices; added only through `register_push_subscription()` |
| `notification_prefs` | Which notifications to send, reminder hour and quiet hours          |
| `notification_log`   | Every notification sent; dedupes messages and caps frequency        |

Every table has RLS enabled. User tables have owner-only policies; `exercises` is read-only for
signed-in users. The `anon` role has no access.

After changing the catalog in `packages/domain`, run `npm run db:catalog` to write a new upsert
migration, then `npm run db:push`.

## Production

See [DEPLOY.md](./DEPLOY.md).
