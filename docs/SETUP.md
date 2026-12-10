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

## What the schema contains

| Table               | Purpose                                                       |
| ------------------- | ------------------------------------------------------------- |
| `profiles`          | One per user, created by a trigger on sign-up                 |
| `health_conditions` | Injuries; inserts require `profiles.health_consent_at`        |
| `goals`             | Primary goal, schedule, equipment and activities              |
| `workout_logs`      | Completed workouts                                            |
| `set_logs`          | Sets of a workout; saved atomically with `save_workout_log()` |
| `body_metrics`      | Body weight and body fat, one entry per day                   |
| `exercises`         | The exercise catalog, generated from `packages/domain`        |
| `entitlements`      | Tier per user (`free` unless a row says otherwise)            |
| `plans`             | Training plans; one active per user, older ones archived      |
| `plan_sessions`     | Weekly sessions of a plan                                     |
| `plan_items`        | Exercises of a session, with the regions a swap protects      |
| `plan_jobs`         | Plan generation jobs; streamed to the client over Realtime    |
| `ai_requests`       | AI usage log, used for quotas                                 |

Every table has RLS enabled. User tables have owner-only policies; `exercises` is read-only for
signed-in users. The `anon` role has no access.

After changing the catalog in `packages/domain`, run `npm run db:catalog` to write a new upsert
migration, then `npm run db:push`.

## Production

See [DEPLOY.md](./DEPLOY.md).
