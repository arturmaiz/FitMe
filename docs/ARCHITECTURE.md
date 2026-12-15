# FitMe architecture

This is the contract every change follows. ESLint enforces most of it (`eslint.config.js`). If a rule
here and the lint config disagree, fix one of them in the same change.

## Monorepo

npm workspaces:

| Path              | What                                                                                |
| ----------------- | ----------------------------------------------------------------------------------- |
| `apps/web`        | React 19 PWA (Vite, TypeScript strict, Tailwind v4)                                 |
| `packages/domain` | `@hayde/domain`: pure TypeScript business logic, shared by the web app **and** Deno |
| `supabase`        | Postgres migrations + RLS, seeds, Edge Functions (Deno)                             |
| `scripts`         | Codegen and setup scripts (catalog seed, DB types, VAPID keys)                      |
| `docs`            | This file, `SETUP.md`, `SECURITY.md`, `DESIGN.md`                                   |

Commands (run from the root):

```bash
npm run dev          # Vite dev server on :5173
npm run lint         # ESLint, zero warnings allowed
npm run typecheck    # tsc in every workspace
npm run build        # production build of apps/web
npm run check        # lint + typecheck + prettier --check
npm run db:catalog   # write the exercise catalog to a new upsert migration
```

The project deliberately has **no automated test suites**. Lint and typecheck are the gate, and they
run in the pre-commit hook and in CI.

## Frontend layers (`apps/web/src`)

```
app/        wiring only: main, router + guards, providers, layouts, global styles
design/     design system: tokens, motion, theme, primitives, feedback, loaders, transitions, icons
            (see docs/DESIGN.md)
features/   one folder per business capability (auth, onboarding, today, plan, workout, …)
modules/    rich, reusable domain UI engines (exercise-player: the 3D demos)
shared/     cross-cutting non-visual code: api clients, hooks, utils, config, i18n, generated types
```

### Import boundaries

Enforced by `boundaries/dependencies`. Default is **disallow**; only these edges exist:

| From                         | May import                                                                                        |
| ---------------------------- | ------------------------------------------------------------------------------------------------- |
| `app`                        | features (public `index.ts` only), modules (public `index.ts` only), design, shared, domain       |
| `features/<x>`               | itself; other features via `index.ts` only (rare); modules via `index.ts`; design, shared, domain |
| `modules/<x>`                | itself; design, shared, domain                                                                    |
| `design`                     | itself; `shared/utils/**` only                                                                    |
| `shared`                     | itself; domain                                                                                    |
| `packages/domain`            | itself and `zod`. No React, Supabase, Deno or browser APIs                                        |
| `supabase/functions/<fn>`    | itself; `_shared`; domain                                                                         |
| `supabase/functions/_shared` | itself; domain                                                                                    |

Path aliases: `@app/*`, `@features/*`, `@modules/*`, `@design/*`, `@shared/*`, `@hayde/domain`.
They are declared twice, in `apps/web/tsconfig.json` and `apps/web/vite.config.ts`; keep them in sync.

### Feature shape

Every feature uses the same internal folders, and only the ones it needs:

```
features/<feature>/
├─ pages/        route-level components (the only place default exports are allowed)
├─ components/   feature UI
├─ hooks/
├─ api/          <feature>.api.ts (data access) · <feature>.queries.ts (TanStack Query hooks)
├─ model/        <feature>.schema.ts · <feature>.types.ts · <feature>.constants.ts
├─ utils/
└─ index.ts      PUBLIC API: the only file other layers may import
```

### Component folders

```
WorkoutSession/
├─ WorkoutSession.tsx          one exported component per file
├─ WorkoutSession.variants.ts  animation/style variants (optional)
├─ useWorkoutSession.ts        hook used ONLY by this component (optional)
├─ workoutSession.utils.ts     helpers used ONLY by this component (optional)
├─ components/                 children used ONLY by this parent
└─ index.ts                    export { WorkoutSession }
```

- **Colocation first.** A child component, hook or util lives next to its only consumer.
- **Promotion ladder.** Code moves up only when a second consumer appears: parent → feature
  `components/` → `shared/` (non-visual), `design/` (visual) or `modules/` (rich domain). Never
  sideways into another feature.
- **Limits.** At most 2 levels of nested `components/`; roughly 250 lines per file.
- **Data flow.** Components never call Supabase: `api/*.api.ts` → `*.queries.ts` → components. Only
  `shared/api/supabaseClient.ts` may import `@supabase/supabase-js` (lint-enforced).
- **Public APIs.** Every feature, module and component folder has an `index.ts`. No top-level barrel
  file, so tree-shaking keeps working.

### Naming

- Components: `PascalCase.tsx` in a `PascalCase/` folder. Hooks: `useCamelCase.ts`. Utils: `camelCase.ts`.
  Feature and module folders: `kebab-case`.
- Role suffixes: `.api.ts`, `.queries.ts`, `.schema.ts`, `.types.ts`, `.constants.ts`, `.utils.ts`,
  `.variants.ts`, `.anim.ts`.
- Types are PascalCase with no `I` prefix (lint-enforced). Constants are `SCREAMING_SNAKE_CASE`.
  Booleans start with `is`, `has` or `should`.
- Named exports everywhere. Default exports only for route pages and tool config files (lint-enforced).
- All user-facing strings go through `t()` from `@shared/i18n/t`.

## Domain package (`packages/domain`)

```
src/
├─ catalog/        exercises per activity · stressTags (tags, muscles, patterns) · catalog helpers
├─ safety/         contraindications · evaluateExercise · filterAllowedExercises · substitutions
├─ progress/       estimated 1RM · milestone badge catalog
├─ progression/    adaptWeek · overload · deload · painPatterns
├─ planner/        fallbackPlanner · templates/ · validatePlan
├─ schemas/        zod: profile · plan · logs
└─ entitlements/   tiers · features (the one feature matrix)
```

It is imported by Vite (via the alias) and by Deno (via `supabase/functions/deno.json`). For that to
work, **relative imports inside the package keep their `.ts` extension**.

**Exercise catalog.** The catalog in code is the single source of truth. `npm run db:catalog` runs
`scripts/seed-catalog.ts`, which writes the whole catalog as an idempotent upsert into a **new**
migration (migrations are append-only, so every catalog change ships as a fresh one and reaches
production with `npm run db:push`). Exercise IDs are never renamed or deleted. Names, cues and
mistakes are catalog content in English, localized with the catalog rather than through `t()`.

**Safety engine.** Each exercise carries stress tags (what it loads) and a load level.
`REGION_STRESS_TAGS` maps each body region to the tags that load it. An active injury blocks an
exercise with a related tag when its load reaches the severity threshold (severity 3: any load;
severities 1–2: high load only, otherwise it is allowed with caution). Conservative mode also blocks
impact and high-load work. `findSubstitutes` returns safe alternatives: regressions first, then the
same movement pattern, then the same muscles; only regressions may still load the injured region.
The same code runs in the browser and in the Edge Functions, and never depends on the tier.

**Plan engine.** `buildAllowlist` filters the catalog by tier, equipment and level, then runs the
safety engine. Every planner, rule-based or AI, may only choose from `allowedIds`.

- `fallbackPlanner` is deterministic. It spreads the goal's activities over fixed weekdays, fills
  strength slots by movement pattern (swapping blocked moves through `findSubstitutes`), fits each
  session to the user's minutes, and caps weekly volume at 24 hard sets per muscle.
- `validatePlan` checks any draft against the allowlist, the schedule, the time budget, the RPE
  ceiling and the volume cap, and returns English errors. The AI gets those errors as feedback.
- `finalizePlan` recomputes which regions each swap protects with the safety engine, so the
  "instead of … protects your knee" notes never come from the model.

**Plan generation** (`supabase/functions/generate-plan`):

1. `POST` creates a `plan_jobs` row and returns `202 {job_id}`, then keeps working in the
   background (`EdgeRuntime.waitUntil`). A running job younger than 3 minutes is reused.
2. The stages go `queued → analyzing → protecting → selecting → balancing → saving → done`. The
   client follows them over Realtime, with polling as a fallback.
3. Premium users (`ai_plans`, 4 a month) get a Claude draft, constrained by a schema whose exercise
   IDs are an enum of the allowlist. The draft is validated; one retry gets the errors.
4. Everyone else, and any AI failure, gets `fallbackPlanner`. Safety never depends on the tier.
5. `save_generated_plan()` archives the previous plan and writes the new one and its job state
   atomically.

The pipeline (repository, service, AI designer, prompt) lives in `_shared/planning`, because the
`adapt-plans` cron runs it too. Its repository filters every query by `userId`, so the same code is
safe with the RLS-scoped client and with the service-role client. Movement patterns the user
reported pain in during the last 28 days (`painfulPatterns`) are left out of the allowlist.

Rate limits (10 jobs a day) and the AI quota are counted from `plan_jobs` and `ai_requests`.
Users can insert and update their own rows but never delete them, so the limits can't be reset.

The plan tables are written through the RLS-scoped user client, so a user could technically write
their own plan rows. This is an accepted trade-off, because the plan only affects that user. Safety
is checked again on read: the plan screen flags a plan whose exercises are now blocked and offers a
rebuild.

**Weekly adaptation** (`supabase/functions/adapt-plans`, pg_cron every 15 minutes):

- `due_plan_adaptations()` lists active plans whose week has ended in the owner's timezone. Each
  run works through them within a 60 s budget; whatever is left waits for the next run.
- Weeks 1→2 and 2→3: `adaptWeek` reads the week's guided workouts for each session. A main item
  progresses (one more rep, then "go heavier" at the top of the range; +10% time or distance)
  when every set hit its target at RPE ≤ 8. It eases off (a set fewer or 15% less, RPE −1) after
  pain or a missed target at RPE ≥ 9, and holds otherwise. Warm-ups and cool-downs never change.
- Week 3→4 is a deload: about 40% less volume, RPE −2.
- After week 4 the block renews through the generate-plan pipeline (`reason = block_renewal`).
  Premium users who trained during the block get the AI planner (at most one AI renewal per run);
  everyone else gets the rules.
- Only prescriptions change, never exercises, so a plan stays inside its safety allowlist.
  `apply_plan_week()` is idempotent on the week number and records a `plan_adaptations` row,
  which the plan screen explains. A failing plan backs off 6, 12 and 24 hours, then stops until
  the user rebuilds.
- The cron functions accept only the `x-cron-secret` header (`verify_jwt = false`). The URL and
  secret pg_cron sends live in Vault.

**Guided workouts** (`features/workout`, route `/train/:sessionId`):

- The workout in progress lives in localStorage (`activeWorkout.store.ts`, zod-validated on read),
  so a reload or a closed tab resumes it, rest timer included. Its transitions are pure functions
  in `utils/activeWorkout.ts`.
- "This hurts" treats the regions the user picks as severity 3 on top of their stored injuries
  (`withPainIn`) and offers `findSubstitutes` from the safety engine. Done sets keep the original
  exercise with `pain_flag`; the rest move to the substitute with `swapped_from_id`.
- Finishing writes the log to an **outbox** in localStorage, keyed by user, under the workout's
  client-generated id. `<WorkoutSync>` (mounted lazily in the app shell) drains it on load and
  whenever the connection returns. `save_workout_log` upserts on that id, so a retry never
  duplicates a workout.

**Progress** (`features/progress`, route `/progress`):

- Aggregations run in Postgres RPCs, scoped to `auth.uid()` and bucketed in the profile timezone
  (weeks run Monday to Sunday): `progress_summary` and `progress_daily` are free;
  `progress_strength`, `progress_prs`, `progress_runs` and `progress_muscles` are the
  `advanced_analytics` feature and raise `42501` for Free users (`private.require_premium()`).
  The 1RM formula is Epley for 1–12 reps, the same as `estimateOneRepMax` in the domain.
- One range filter scopes every chart below it. Saving a workout invalidates the `['progress']`
  query prefix.
- **Milestones** are awarded by the server: a statement-level trigger on `workout_logs` runs
  `private.award_milestones`, which is idempotent and never takes a badge back. Clients may only
  set `seen_at`, which makes the badge reveal play once. The thresholds live in
  `packages/domain/src/progress/milestones.ts` and are mirrored in that SQL function.
- Helper functions that clients must not call through the Data API live in the `private` schema.

**Notifications** (`features/notifications`, `supabase/functions/send-notifications`, `public/sw.js`):

- A device turns push on only from a tap on Profile (never a prompt on load). The browser
  subscription goes to `register_push_subscription`, which gives the endpoint to whoever registered
  it last; signing out unsubscribes the browser and deletes its row. iPhone and iPad Safari get a
  Home Screen guide instead, because push works only in the installed app there.
- `notification_prefs` holds the per-kind switches and quiet hours (no row means the defaults).
  Changes save one by one, optimistically.
- Hourly, `notification_facts()` (service role only) returns each subscribed user's local-time
  facts, and `chooseNotification` in `packages/domain/src/notifications` picks at most one message:
  a renewed block, a new badge, the Sunday-evening recap, or an inactivity nudge at 3, 7 and 14
  days. The rules: none in quiet hours, at most 2 a day, and nudges only in the 18:00–21:00 window
  when nothing else went out that day.
- The function claims the message's dedupe key in `notification_log` before sending, so a
  repeated run never sends it twice, then sends to every device and deletes devices the push
  service reports gone (404/410).
- `_shared/push/webPush.ts` implements `aes128gcm` encryption (RFC 8291) and VAPID (RFC 8292) on
  WebCrypto with no dependency. The copy lives in `send-notifications/templates.ts` and only links
  to in-app paths; the service worker refuses any other origin.
- `/sw.js` is plain JavaScript outside the bundle: a network-first app shell (cached for offline),
  cache-first hashed assets, push display, and focusing or opening the app on a tap.

**AI coach** (`features/coach`, `supabase/functions/coach-chat`, `coach-proposal`, `coach-checkin`):

- The coach reads a context snapshot the server builds (profile, active injuries, the plan and
  week, recent logs and pain flags, progress, nutrition when on). User text is untrusted data and
  goes through `_shared/ai/untrustedInput.ts`. Claude is called only from Edge Functions.
- Chat streams over `streamEdgeFunction`; the client renders deltas and sees saved messages and
  proposals as events. Usage is counted in `ai_requests` (`purpose = coach_chat`), so the UI
  allowance and the server limit agree. Free users get `COACH_FREE_MESSAGES_PER_WEEK`; Premium gets
  a daily fair-use cap.
- Plan changes are proposals. The trainee approves them in the UI, and `coach-proposal` re-checks
  each change against the safety allowlist and `validatePlan` before writing it. Nothing changes
  without approval.
- The weekly check-in runs after `adapt-plans`. Proactive outreach and check-in pushes hand off to
  `send-notifications` (see the `TODO(phase-8)` markers in `coach-checkin`).
- Coach memory is one short `coach_notes` row per user, which the trainee can view and clear.

**Nutrition** (`features/nutrition`, `packages/domain/src/nutrition`, `foods` catalog):

- Off until the trainee turns it on. Food is logged in grams per meal slot in `food_logs`, with
  nutrients computed from the per-100 g catalog. Custom foods, recipes and saved meals are owner-only.
- Targets come from the domain (profile, goal, activity), with safe floors and a capped weight-loss
  pace. Training days can get more carbohydrate. Users can override every target or hide the numbers.
- Barcode lookups go through an Edge Function that caches Open Food Facts results. The disclaimer is
  "not medical or dietetic advice", and the copy is neutral about foods.

## Backend (`supabase`)

```
supabase/
├─ config.toml
├─ migrations/   YYYYMMDDHHMMSS_<verb>_<subject>.sql, one concern each, RLS next to its table
├─ seeds/        dev_users.sql (local only); the catalog ships as generated migrations
└─ functions/
   ├─ deno.json  import map
   ├─ _shared/   http · auth · db · validation · security · ai · push · logging · config
   └─ <fn>/      index.ts → handler.ts → service.ts → repository.ts (+ schema.ts, prompt.ts)
```

- **Layering.** `index → handler → service → repository`; each layer calls only the one below.
  Services receive their dependencies (repository, AI client, clock) as parameters.
- **Least privilege.** Functions use the RLS-scoped `userClient`. The service-role `adminClient` is
  allowed only in `adapt-plans`, `send-notifications`, `stripe-webhook` and `delete-account`
  (lint-enforced).
- **Migrations are append-only.** Never edit an applied migration; add a forward one.
- **RLS on every table, deny by default.** Policies sit in the same migration as their table.

## Tooling

- ESLint flat config: typescript-eslint `strictTypeChecked`, react-hooks, jsx-a11y (strict),
  eslint-plugin-boundaries, import-x (ordering, no cycles, no default exports), no
  `dangerouslySetInnerHTML`.
- TypeScript strict, plus `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes` and
  `noPropertyAccessFromIndexSignature`.
- Prettier + EditorConfig.
- Husky: `pre-commit` runs lint-staged and typecheck; `commit-msg` runs commitlint
  (Conventional Commits).
- CI (`.github/workflows/ci.yml`): lint, typecheck, format check, build, `npm audit`, CodeQL, gitleaks.
