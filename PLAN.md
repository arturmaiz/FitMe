# Plan: Hayde, an AI-powered, injury-aware training app

## Context
Hayde is a web app (installable PWA). Trainees set a goal (muscle gain, fat loss, endurance, flexibility…) and record their health status, such as shoulder or knee injuries. They then get a personalized, injury-safe workout plan that adapts automatically as they train. The repository is empty, so this is a greenfield build.

The product needs:
- injury-safe, goal-driven plans that adapt over time
- many activities: strength, running, yoga, Pilates, HIIT and mobility
- an in-app 3D demonstration for every exercise
- a polished progress page
- push notifications for progress and inactivity
- free and paid tiers
- top-tier UI/UX and strong security

**Decisions already made**
- **Backend:** Supabase (Postgres + Row-Level Security, Auth, Edge Functions, pg_cron). No servers to manage.
- **Plan engine:** hybrid AI. Claude designs the plan but may only pick exercise IDs from a pre-filtered, injury-safe allowlist. A deterministic validator checks the output, and a rule-based planner takes over if the AI fails.
- **Visuals:** an in-code 3D mannequin built with react-three-fiber, with each exercise's animation authored as keyframe data. No external assets or licenses.
- **Language:** English only, with all strings in i18n-ready files.
- **No automated tests.** The project has no unit, database, E2E or visual test suites, and no test tooling. Lint and typecheck stay because they enforce the architecture.

---

## Guiding principles
1. **Safety is deterministic, not AI-driven.** The AI only chooses from what the safety engine already allows. If the AI is wrong or unavailable, the user still gets a safe plan.
2. **One source of truth.** The exercise catalog, the tier/feature matrix and the zod schemas live in `packages/domain` and are shared by the frontend and the Edge Functions.
3. **The server enforces, the UI mirrors.** Entitlements, rate limits and ownership are checked in RLS and Edge Functions. The UI only reflects them.
4. **Design system first.** Every screen is built from shared tokens, motion and primitives, so polish is consistent instead of bolted on.
5. **Ship a usable core early.** Phases are ordered so a free user can onboard, get a plan and train before payments and automation are added.

---

## Tech stack
| Layer | Choice |
|---|---|
| Frontend | React 19, TypeScript (strict), Vite, React Router, TanStack Query, react-hook-form + zod |
| UI | Tailwind CSS v4 (CSS-first `@theme` tokens), Radix UI primitives, Motion (`motion/react`), lucide icons, self-hosted variable font |
| 3D | three.js via @react-three/fiber + drei, in a lazy-loaded chunk |
| Charts | visx (load the `dataviz` skill before building charts) |
| PWA | vite-plugin-pwa: install to home screen, offline shell, service worker for Web Push |
| Backend | Supabase: Postgres + RLS, Auth, Edge Functions (Deno), pg_cron + pg_net, Realtime |
| AI | Claude API, called only from Edge Functions, with structured JSON output. The model ID is a server-side config value (check the `claude-api` skill for the current model and SDK usage when implementing) |
| Payments | Stripe Checkout + Customer Portal + webhooks |
| Push | Standard Web Push (VAPID). iOS needs the PWA installed (iOS 16.4+), and the UI guides the user through that |
| Email | Custom SMTP for Supabase Auth emails (for example Resend), because the built-in sender is heavily rate-limited |
| Hosting | Cloudflare Pages (static, free). It allows real security headers (CSP, HSTS, frame-ancestors), which GitHub Pages cannot. Deployed from GitHub Actions |

---

## Architecture

The architecture is feature-based and layered, with tool-enforced boundaries: a Bulletproof-React / Feature-Sliced-style frontend, and handler → service → repository on the backend. It is written up in `docs/ARCHITECTURE.md` and enforced by ESLint.

### Monorepo root (npm workspaces)
```
/
├─ apps/web/                  React PWA (the frontend)
├─ packages/domain/           Pure TypeScript business logic shared by the frontend AND the Edge Functions
├─ supabase/                  Database, RLS, Edge Functions
├─ scripts/                   seed-catalog.ts · gen-db-types.sh · generate-vapid-keys.ts
├─ docs/                      ARCHITECTURE.md · SETUP.md · SECURITY.md · DESIGN.md
├─ .github/
│  ├─ workflows/              ci.yml (lint, typecheck, build, npm audit, CodeQL, gitleaks) · deploy.yml
│  └─ dependabot.yml
├─ package.json  tsconfig.base.json  eslint.config.js  .prettierrc  .editorconfig
└─ .env.example  .gitignore  CLAUDE.md  README.md
```

### Frontend: `apps/web/`
```
apps/web/
├─ index.html  vite.config.ts  tsconfig.json
├─ public/                    _headers (security headers) · manifest icons · robots.txt
└─ src/
   ├─ app/                    APPLICATION LAYER: wiring only, no business logic
   │  ├─ main.tsx  App.tsx
   │  ├─ router/              routes.tsx · guards/ (RequireAuth, RequireOnboarding, RequirePremium)
   │  ├─ providers/           AppProviders.tsx (Query, Auth, Theme, Motion, Toast)
   │  ├─ layouts/             AppShell/ (BottomTabBar/, Sidebar/) · AuthLayout/
   │  └─ styles/              globals.css · fonts.css · theme.css (Tailwind @theme tokens)
   │
   ├─ design/                 DESIGN SYSTEM: presentational only, never fetches data or imports features
   │  ├─ tokens/              TS mirror of the CSS tokens for JS use (charts, 3D lighting, canvas)
   │  ├─ motion/              durations.ts · easings.ts · springs.ts · variants.ts · useReducedMotionPref.ts
   │  ├─ primitives/          Button/ Card/ Chip/ Toggle/ TextField/ Tabs/ Tooltip/ Dialog/ Sheet/ Stepper/ ProgressRing/ NumberTicker/
   │  ├─ feedback/            Skeleton/ Toast/ EmptyState/ ErrorState/ OfflineBanner/ Confetti/
   │  ├─ loaders/             SplashLoader/ PlanGenerationLoader/ MannequinLoader/
   │  ├─ transitions/         PageTransition/ SharedElement/ StaggerList/
   │  ├─ theme/               ThemeProvider · useTheme (system/light/dark, circular reveal)
   │  ├─ icons/
   │
   ├─ features/               FEATURE LAYER: one folder per business capability
   │  ├─ auth/ onboarding/ today/ plan/ workout/ progress/
   │  ├─ design-showcase/     the dev-only /design route (a feature so it can use t())
   │  ├─ library/ billing/ notifications/ settings/ coach/ nutrition/
   │  └─ <feature>/           same internal shape everywhere (only the folders it needs):
   │     ├─ pages/            route-level components
   │     ├─ components/       feature UI
   │     ├─ hooks/
   │     ├─ api/              <feature>.api.ts (data access) · <feature>.queries.ts (TanStack hooks + mutations)
   │     ├─ model/            <feature>.schema.ts · <feature>.types.ts · <feature>.constants.ts
   │     ├─ utils/
   │     └─ index.ts          PUBLIC API: the only thing other layers may import
   │
   ├─ modules/
   │  └─ exercise-player/     the 3D demonstration engine
   │     ├─ mannequin/        Mannequin.tsx · skeleton.ts (joint hierarchy) · MuscleRegion.tsx
   │     ├─ props/            Dumbbell, Barbell, Kettlebell, Mat, Bench, Band, Box
   │     ├─ animations/       one file per exercise (squat.anim.ts…) + registry.ts
   │     ├─ engine/           interpolate.ts (slerp + easing) · ik.ts (two-bone IK) · timeline.ts
   │     ├─ player/           ExercisePlayer/ (PlayerControls/, PhaseCaption/, cameraPresets.ts)
   │     ├─ editor/           PoseEditor/ (dev-only)
   │     └─ index.ts
   │
   └─ shared/                 CROSS-CUTTING, NON-VISUAL code
      ├─ api/                 supabaseClient.ts · queryClient.ts · queryKeys.ts · apiError.ts
      ├─ hooks/               useMediaQuery · useOnlineStatus · useHaptics · useInterval
      ├─ utils/               format/ (duration, weight, pace) · date/ · units/ · cn.ts · invariant.ts
      ├─ config/              env.ts (zod-validated import.meta.env) · constants.ts · featureFlags.ts
      ├─ lib/                 pwa/registerSW.ts · push/subscribePush.ts · storage/offlineQueue.ts
      ├─ i18n/                en.json · t.ts
      └─ types/               database.types.ts (generated by `supabase gen types`; never hand-edited)
```

**Component folder rules**
```
WorkoutSession/
├─ WorkoutSession.tsx          one exported component per file
├─ WorkoutSession.variants.ts  animation/style variants (optional)
├─ useWorkoutSession.ts        hook used ONLY by this component (optional)
├─ workoutSession.utils.ts     helpers used ONLY by this component (optional)
├─ components/                 children used ONLY by this parent
│  ├─ SetRow/
│  └─ RestTimer/
└─ index.ts                    export { WorkoutSession }
```
- **Colocation first:** a child component, hook or utility lives next to the only parent that uses it.
- **Promotion ladder:** code moves up only when a second consumer appears: the parent → the feature's `components/` → `shared/` (non-visual), `design/` (visual) or `modules/` (rich domain). Never sideways into another feature.
- **Limits:** at most 2 levels of nested `components/`, and roughly 250 lines per file. Past that, split or promote.
- **Data flow:** components never call Supabase directly: `api/*.api.ts` → `*.queries.ts` → components. Business rules live in `packages/domain`.
- **Public APIs:** every feature, module and component folder has an `index.ts`. Deep imports into another folder's internals are forbidden. There is no top-level barrel file, so tree-shaking keeps working.

**Import boundaries** (enforced with `eslint-plugin-boundaries`)
| Layer | May import from |
|---|---|
| `app` | features, modules, design, shared, domain |
| `features/*` | modules, design, shared, domain, and other features only via their `index.ts` (rare) |
| `modules/*` | design, shared, domain |
| `design` | shared/utils |
| `shared` | domain |
| `packages/domain` | nothing app-specific: pure TS, no React, Supabase or Deno APIs |

Path aliases: `@app/*`, `@features/*`, `@modules/*`, `@design/*`, `@shared/*`, `@hayde/domain`.

**Naming**
- PascalCase for component files and folders, `useCamelCase.ts` for hooks, camelCase for utilities, kebab-case for feature and module folders.
- Role suffixes: `.api.ts`, `.queries.ts`, `.schema.ts`, `.types.ts`, `.constants.ts`, `.utils.ts`, `.variants.ts`, `.anim.ts`.
- Types are PascalCase with no `I` prefix. Constants are `SCREAMING_SNAKE_CASE`. Booleans start with `is`, `has` or `should`.

### Shared domain package: `packages/domain/`
```
packages/domain/
├─ package.json  tsconfig.json  deno.json   (importable by Vite AND by Deno)
└─ src/
   ├─ catalog/        exercises/ per activity (strength, running, yoga, pilates, mobility, hiit) · stressTags.ts
   ├─ safety/         contraindications.ts · filterAllowedExercises.ts · substitutions.ts
   ├─ progression/    overload.ts · deload.ts
   ├─ planner/        fallbackPlanner.ts · templates/ (goal × activity) · validatePlan.ts
   ├─ schemas/        profile · plan · logs
   ├─ entitlements/   tiers.ts · features.ts (one feature matrix for UI and server)
   └─ index.ts
```
The catalog in code is the single source of truth. `scripts/seed-catalog.ts` generates the database seed from it, so the DB and the app can never disagree on exercise IDs.

### Backend: `supabase/`
```
supabase/
├─ config.toml
├─ migrations/                 YYYYMMDDHHMMSS_<verb>_<subject>.sql, one concern each, RLS next to its table
├─ seeds/                      exercises.sql (generated) · dev_users.sql (local only)
└─ functions/
   ├─ deno.json                import map (@hayde/domain, zod, stripe, web-push, anthropic sdk)
   ├─ _shared/
   │  ├─ http/                 createHandler.ts (method check, CORS, error→response) · responses.ts · errors.ts
   │  ├─ auth/                 requireUser.ts · requireEntitlement.ts
   │  ├─ db/                   userClient.ts (RLS-scoped) · adminClient.ts (service role, restricted)
   │  ├─ validation/           parseJsonBody.ts (zod)
   │  ├─ security/             rateLimit.ts · verifyStripeSignature.ts
   │  ├─ ai/                   claudeClient.ts · untrustedInput.ts
   │  ├─ push/                 webPush.ts
   │  ├─ logging/              logger.ts (structured JSON, PII redaction)
   │  └─ config/               env.ts (validated secrets; fails fast if one is missing)
   ├─ generate-plan/           every function has the same shape:
   │  ├─ index.ts              Deno.serve(createHandler(handler))
   │  ├─ handler.ts            HTTP: parse, auth, call service, shape response
   │  ├─ service.ts            orchestration: safety filter → AI → validate → fallback
   │  ├─ repository.ts         typed data access only
   │  ├─ prompt.ts             system prompt + output schema
   │  └─ schema.ts             request/response zod schemas
   ├─ adapt-plans/  send-notifications/  push-subscribe/  coach-chat/  coach-checkin/
   ├─ create-checkout/  customer-portal/  stripe-webhook/
   └─ export-data/  delete-account/
```
- **Layering:** `index → handler → service → repository`. Each layer calls only the one below it. Services receive their dependencies (repository, AI client, clock) as parameters.
- **Least privilege:** functions use the user-scoped client (RLS applies) by default. `adminClient` is allowed only in cron, webhook and deletion functions, and a lint rule flags any other import.
- **Migrations:** applied migrations are never edited; changes go in a new forward migration.

### Tooling
- ESLint flat config: typescript-eslint strict, react-hooks, jsx-a11y, boundaries, import ordering, no default exports (except route pages).
- Prettier, EditorConfig, and `tsc --noEmit` in strict mode with `noUncheckedIndexedAccess`.
- Husky + lint-staged pre-commit (lint, format, typecheck changed files) and Conventional Commits.
- `CLAUDE.md` summarizes `docs/ARCHITECTURE.md` so future work follows the same rules.

---

## Data model
Postgres with RLS on every table, deny by default. Every table has `created_at` / `updated_at`, and foreign keys on `user_id` are indexed.

| Table | Purpose |
|---|---|
| `profiles` | birth year, sex, height, weight, experience level, units, timezone, PAR-Q+ answers, health-data consent timestamp |
| `health_conditions` | body region (shoulder, knee, lower back, hip, wrist, ankle, neck, elbow), type, severity 1–3, optional notes, active flag |
| `goals` | primary goal, target date, days per week, minutes per session, equipment[], preferred activities[] |
| `exercises` | public read-only catalog: activity, primary/secondary muscles, equipment, difficulty, `stress_tags[]` (`overhead_press`, `deep_knee_flexion`, `loaded_spinal_flexion`, `impact`, `wrist_extension_load`…), regression/progression links, cues, breathing, common mistakes, `animation_key`, `is_premium` |
| `plans` | versioned; status (active/archived), `source` (ai or rules), rationale, block start/end, week index |
| `plan_sessions`, `plan_items` | sets, reps, duration, distance, pace, RPE target, rest, order, notes, swap reason |
| `plan_jobs` | async generation jobs: status (queued, running, done, failed), stage label for the loader, result plan ID, error |
| `workout_logs`, `set_logs` | actuals, RPE, mood, `pain_flag`, client-generated UUIDs so offline sync is idempotent |
| `body_metrics`, `milestones` | weight over time; PRs, streaks, badges |
| `entitlements` | tier, status, period end, Stripe customer ID. Users read only their own row; only the Stripe webhook (service role) writes it |
| `stripe_events` | processed webhook event IDs, so a re-sent event is never applied twice |
| `push_subscriptions`, `notification_prefs`, `notification_log` | devices; quiet hours and frequency; every message sent |
| `ai_requests` | audit log, token usage and per-user rate limiting |
| `admin_users`, `admin_audit_log` | who may open the admin console and with which role; an append-only record of admin views, admin actions and security events |
| `coach_threads`, `coach_messages` | coach conversations (user, coach, check-in and outreach messages) |
| `coach_proposals` | plan changes the coach proposed: the change as JSON, reason, status (pending, approved, rejected, expired) |
| `coach_notes` | the coach's short memory of each trainee, which the trainee can view and clear |
| `foods`, `user_foods`, `meals` | public food catalog (nutrients per 100 g), custom foods and recipes, saved meals |
| `food_logs`, `nutrition_targets`, `water_logs` | logged food in grams per meal slot, calorie and macro targets, water |

---

## Core flows

### 1. Onboarding wizard
One decision per screen, animated, with progress saved after each step so a reload never loses answers:
1. Goal
2. Activities
3. Schedule and equipment
4. Body and experience
5. Injuries on an interactive tappable body map, with severity and notes
6. PAR-Q+ health screen and explicit consent to store health data. A red flag shows a "consult a professional" notice and switches the plan to conservative mode.
7. The "building your plan" loader, then the plan reveal

### 2. Plan generation
Generation takes 6–15 s, so it runs as an async job instead of holding one HTTP request open:
1. The client calls `generate-plan`. It verifies the JWT, validates input with zod, checks the entitlement and rate limit, creates a `plan_jobs` row and returns the job ID at once.
2. The client follows the job over Supabase Realtime. Each stage update drives the narrative loader ("Analyzing your goals → Protecting your knee → Selecting exercises → Balancing your week").
3. **Safety filter** (`packages/domain/safety`) builds an allowlist from the catalog:
   - Severity 3 blocks every exercise with a related stress tag.
   - Severities 1–2 block only high-load variants and prefer regressions.
   - Conservative mode (PAR-Q+ red flag) also caps intensity and removes high-impact work.
4. **AI design:** Claude is called with a structured output schema in which `exercise_id` is an enum of the allowlist.
   - The user's free-text notes go in a delimited block marked as untrusted data.
   - The system prompt holds the coaching rules: volume landmarks, a balanced split, warm-up and cool-down, and session formats for running, yoga and Pilates.
   - The static system prompt and catalog context use prompt caching to cut cost and latency. Output tokens are capped and the call has a timeout.
5. **Validation:** zod parse, then sanity checks: every exercise is in the allowlist, weekly volume and session duration are within bounds, and there is at least one rest day.
6. If validation fails, retry once with the errors fed back. If it fails again, or the AI is unavailable, `fallbackPlanner` builds the plan.
7. Save the plan as a new version, archive the old one, and mark the job done.

Every plan stores a short "Why this plan" rationale, and every swap of an injured movement carries a reason, such as "Landmine press instead of overhead press: protects your shoulder".

### 3. Today and guided workout
- The Today screen shows the day's session card, or a rest-day card with optional mobility.
- Workout mode goes exercise by exercise, with an inline 3D demo, set logging, a rest timer and haptics on mobile.
- An in-session "this hurts → swap" button picks a safe alternative from `substitutions.ts` and sets a pain flag.
- Logs save to an offline queue first and sync when the connection returns. Client-generated IDs make syncing the same log twice harmless.
- A workout in progress survives a reload or a closed tab.

### 4. Automatic plan updates (`adapt-plans`, pg_cron)
- **Weekly:** deterministic progression from the logs. Add load or reps when targets were hit at RPE ≤ 8; hold or reduce after misses or pain flags. A deload week comes every 4th week.
- **End of each 4-week block:** a fresh block that rotates exercises and changes the stimulus. Premium users get the AI planner; Free users get the rule-based one.
- A pain flag excludes that movement pattern from the next generation.
- The cron job processes users in batches and records progress, so one failure or timeout does not stop the whole run.

### 5. Progress page
- Hero stats: streak, sessions this month, total minutes
- Consistency calendar heatmap
- Weekly minutes stacked by activity
- Strength trend lines with estimated 1RM
- Running distance and pace trends
- Muscle-group heatmap on a body figure
- PR timeline and milestone badges
- Body-weight trend

Charts are animated, theme-aware and accessible. Aggregations run in Postgres views or RPCs so the page loads fast even with a long history.

### 6. Notifications (`send-notifications`, hourly pg_cron)
Runs hourly so each user is reached at a sensible local time, respecting their timezone and quiet hours. It sends:
- inactivity nudges at 3 and 7 days, plus a gentle 14-day "welcome back" with an easier session
- a weekly progress recap
- PR and milestone celebrations
- "your new plan is ready"

Copy comes from varied templates. Each message is recorded in `notification_log`, which also prevents duplicates and caps frequency. Users control every type in Settings. Expired push subscriptions (HTTP 404/410) are removed automatically.

### 7. AI coach (`coach-chat`, `coach-checkin`)
A personal coach that follows each trainee, helps them progress, and reaches out when something needs attention. It is built on Claude, called only from Edge Functions, and it works within the same safety rules as the planner.

- **Chat in the app:** a Coach tab where the trainee asks anything ("my knee feels tight", "why did my bench stall?", "can I swap today's run?"). Each answer is grounded in a context snapshot the server builds: the profile, active injuries, the current plan and week, recent logs and pain flags, progress trends and milestones. Answers stream in and are rendered as plain text.
- **Weekly check-in:** after the weekly `adapt-plans` run, the coach reviews the week (sessions done vs planned, RPE, pain flags, PRs, trends) and writes a short summary with one concrete next step. It appears in the Coach tab and is sent as a push notification.
- **Proactive outreach:** the hourly notifications run also checks coach triggers: a stalled lift (no e1RM gain for 3 weeks), repeated pain in one region, two missed sessions in a row, or a strong week. The coach then opens a thread with a short message. These messages respect the same quiet hours, daily cap and switches as other notifications, with their own "Coach messages" switch.
- **Plan changes with approval:** the coach can propose changes through tools: swap an exercise, adjust sets, reps or load, move a session to another day, add a deload, or rebuild the block. A proposal shows as a card with the reason and a before/after view. Nothing changes until the trainee taps Approve. The server then checks the change again against the safety allowlist and `validatePlan` before writing it.
- **Safety:** the coach uses only the exercises the safety engine allows. It never diagnoses. For red flags (sharp pain, swelling, numbness, chest pain, dizziness) it tells the trainee to stop and see a professional. User text is treated as untrusted data, and every tool call is validated on the server.
- **Memory:** a short `coach_notes` summary per user (preferences, what worked, what to avoid) that the coach updates after conversations, so it remembers the trainee across sessions. The trainee can view and clear it.
- **Tables:** `coach_threads`, `coach_messages`, `coach_proposals` (status pending, approved, rejected or expired), `coach_notes`. RLS is owner-only. Usage is logged in `ai_requests` for rate limits and the quota.
- **Nutrition context:** when the trainee tracks nutrition (flow 8), the snapshot includes daily intake vs targets and protein consistency, so the coach can connect training and eating (for example, a stalled lift during a long calorie deficit).

### 8. Nutrition tracking (opt-in)
For trainees who weigh their food and want to stay on track. It is off until the trainee turns it on, so people who don't want it never see calorie numbers.

- **Logging, fast:** a Nutrition tab with today's meals (breakfast, lunch, dinner, snacks). Add a food by search, a barcode scan, recents and favorites, or a saved meal ("my usual breakfast"). Amounts are in grams by default (or ml, or servings), with a number pad built for quick entry from a kitchen scale. Copy yesterday's meal in one tap.
- **Food data:** a `foods` catalog seeded from open data (USDA FoodData Central, Open Food Facts for barcodes), plus custom foods and recipes the trainee creates. Nutrients per 100 g: energy, protein, carbs, fat, and optionally fiber, sugar and sodium. Lookups for barcodes go through an Edge Function that caches results.
- **Targets:** calories and macros are computed in `packages/domain/nutrition` from the profile (weight, height, age, sex, activity) and the goal (muscle gain, fat loss, endurance, maintenance), with protein set per kg of body weight. The trainee can override every target. Training days can get more carbs than rest days.
- **Views:** a daily ring for calories and bars for protein, carbs and fat that fill as you log; a weekly view with averages and adherence; body-weight trend next to average intake on the Progress page.
- **Water:** an optional quick-tap water counter.
- **Plan and coach integration:** intake and body-weight trends feed the coach and the block renewal. For example, a long deficit can trigger a recovery-focused week, and consistent high protein with a surplus can support a higher volume block.
- **Healthy guardrails:** targets never go below safe minimums (no crash-diet targets, and a floor relative to estimated expenditure). Weight-loss pace is capped at a safe weekly rate. The tone is neutral, with no "good" or "bad" foods. Numbers can be hidden, keeping only habits and protein. The feature is not offered as part of conservative mode's red-flag flow, and the disclaimer notes that it is not medical or dietetic advice.
- **Offline:** entries use the same offline queue and client-generated IDs as workouts.
- **Tables:** `foods` (public catalog, read-only), `user_foods` (custom foods and recipes), `meals` (saved meals), `food_logs` (date, meal slot, food, grams, computed nutrients), `nutrition_targets`, `water_logs`. RLS is owner-only except the public catalog.

### 9. Admin console (`/admin`, owner only)
A management area for the app's owner to monitor how trainees use Hayde and where to improve it. It is a separate lazy-loaded route group that never ships in the trainee bundle.

- **Access:** only accounts listed in `admin_users` (role `owner` or `viewer`), with TOTP MFA required. RLS denies everything else. All admin data comes from `admin_*` RPCs in the `private`-guarded pattern (`security definer` plus an `is_admin()` check), never from the service-role key in the browser.
- **Overview:** total and new users, DAU/WAU/MAU, the activation funnel (sign-up → onboarding done → first plan → first workout → second week), week-by-week retention cohorts, workouts per day, and the free vs premium split with conversion.
- **Training health:** plan generations (AI vs rules, fallback rate, failures, average time), weekly adaptation results (progressed, held, eased, deload), pain-flag rate by body region and exercise, the most-swapped exercises, and workouts abandoned midway.
- **Engagement:** notification opt-in rate, sends and delivery per kind, devices removed; coach usage (messages, check-ins, proposals approved vs rejected); nutrition usage (opt-in rate, days logged).
- **Cost and reliability:** Claude usage and estimated cost per day and per feature (from `ai_requests`), Edge Function errors, and cron run summaries (`adapt-plans`, `send-notifications`).
- **User lookup:** search by email to help with support. It shows account status, tier, plan and activity counts. Health details (injuries, notes, nutrition) stay hidden unless the owner opens them with a stated reason, and that access is recorded.
- **Audit log:** an append-only `admin_audit_log` of every admin view of user data and every admin action (who, what, when, target, reason), plus security events (sign-in failures, rate-limit hits, blocked requests). It is readable in the console and cannot be edited or deleted, even by admins.
- **Privacy:** charts use aggregates. Small groups (fewer than 5 users) are suppressed, so no individual can be identified from a breakdown.
- **UI:** the same design system, with charts from `design/charts`, a date-range filter that scopes the whole page, and CSV export of each table.

---

## Free vs Premium
| Free | Premium (monthly / yearly) |
|---|---|
| 1 active plan, rule-based, refreshed every 4 weeks | AI-personalized plans, plus on-demand regeneration (4 per month) |
| Weekly progression | Weekly smart adaptation from logs and pain flags |
| Core library (~30 exercises) with 3D demos | Full library, plus yoga flows, Pilates and running programs (5K/10K) |
| Basic progress (streak, calendar, minutes) | Advanced analytics (1RM trends, muscle heatmap, pace, PRs), data export |
| Reminders and nudges | Unlimited injury-aware swaps, multiple goals |
| AI coach taste: 5 chat messages a week, the weekly check-in summary (without plan changes) | Full AI coach: unlimited chat (fair-use cap), weekly check-ins, proactive outreach, plan changes with approval |
| Nutrition: food logging (search, recents, grams), daily calorie and macro targets | Nutrition: barcode scanning, saved meals and recipes, training-day targets, weekly trends, nutrition in the coach and plan |

Injury safety is never a paid feature: every tier gets the full safety filter. The tier matrix lives in `packages/domain/entitlements` and is enforced in the Edge Functions and in RLS on premium catalog rows. Downgrades keep the user's data and history; only premium features lock.

---

## 3D exercise demonstrations
- **Mannequin:** a stylized, gender-neutral figure of capsules and spheres in a joint hierarchy (pelvis → spine → chest → head; shoulders, elbows, wrists, hips, knees, ankles). Muscle regions are separate meshes so target muscles can glow.
- **Animations are data:** keyframes `{t, joints: {name: [x,y,z]}, root: [x,y,z]}`, interpolated with quaternion slerp and easing. Two-bone IK keeps feet and hands planted where needed. Phase captions are synced to the timeline ("Lower — inhale", "Drive — exhale").
- **Player:**
  - orbit and zoom, with front, side and 45° camera presets
  - speed control and loop
  - target-muscle highlight
  - a step-by-step cue list and common-mistakes notes
  - a `prefers-reduced-motion` fallback that shows static key poses
- **Performance:** lazy-loaded, renders only while on screen, DPR capped on mobile, one shared WebGL context.
- **Authoring:** the dev-only PoseEditor exports keyframes straight to an `.anim.ts` file, so adding an exercise is quick.
- **Launch set:** about 40 animated exercises across strength, mobility, yoga, Pilates and running drills. Exercises without an animation yet show a static pose card, so the library can grow ahead of the animations.

---

## Security
- **Data access:** RLS on every table, deny by default. Clients never get the service-role key. Policies are reviewed table by table as part of each migration.
- **Auth:** Supabase Auth with PKCE; email + strong password with leaked-password (HIBP) checks; Google and Apple OAuth; optional TOTP MFA; Cloudflare Turnstile CAPTCHA on signup and login.
- **Edge Functions:**
  - every request: JWT verification, zod input validation, per-user rate limits, CORS restricted to the app origin
  - Stripe webhook: signature verification plus idempotency through `stripe_events`
  - secrets: only in Supabase secrets, validated at startup
- **AI safety:** user text is treated as untrusted (prompt-injection hardening). Output is constrained by the schema and the allowlist and rendered as plain text. There is no `dangerouslySetInnerHTML` anywhere.
- **Headers** (Cloudflare `_headers`): strict CSP (no inline scripts; the theme no-flash snippet is allowed by hash; `connect-src` limited to Supabase and Stripe), HSTS preload, `frame-ancestors 'none'`, `Referrer-Policy`, `Permissions-Policy`, `X-Content-Type-Options`.
- **Health-data privacy:** health data is treated as special-category data. That means explicit consent, minimal collection, encryption at rest (Supabase), in-app data export and account deletion (GDPR), a privacy policy page, and a "not medical advice" disclaimer.
- **Logging:** structured logs with PII and health details redacted.
- **Supply chain:** lockfile, `npm audit`, Dependabot, CodeQL and gitleaks in CI.

---

## UI/UX and motion design system
Built before any feature screen, so every screen inherits it. The benchmark is the polish of Apple Fitness+, Linear, Arc, Strava and Oura. It lives in `src/design/` and is showcased on a dev-only `/design` route. `docs/DESIGN.md` documents it.

### Visual foundation
- **Tokens:** defined once as CSS variables in Tailwind's `@theme`, with a TS mirror in `design/tokens` for charts, canvas and 3D lighting.
  - color: semantic roles (surface levels 0–3, content primary/secondary/muted, accent, success, warning, danger) plus one hue per activity
  - typography: a fluid `clamp()` type scale with tabular numerals for stats
  - spacing on a 4/8-pt grid, radii, layered elevation and glass blur, a z-index scale
- **Themes:** dark-first with a light theme. It follows the system setting with a manual toggle. Theme changes use a View Transitions circular reveal. Colors are defined in OKLCH and chosen to meet WCAG AA contrast.
- **Look:** soft depth, subtle gradients and grain on hero surfaces, per-activity accent hues, and a 3D mannequin lit to match the theme.

### Motion system (`src/design/motion/`, the single source of truth)
- **Durations:** instant 100 ms, quick 180 ms, base 260 ms, slow 420 ms, and 600 ms+ for hero moments.
- **Easings** (standard, emphasized, exit) and **springs** (snappy, gentle, bouncy).
- **Choreography rules:** enter takes longer than exit; list items stagger 30–40 ms; motion follows spatial logic (a drill-down slides in, a modal rises, a sheet drags); only `transform` and `opacity` are animated.
- **Reduced motion:** `prefers-reduced-motion` plus an in-app toggle. Every variant degrades to a fade or an instant change, and the 3D player shows static key poses.

### Navigation and transitions
- Route transitions use the View Transitions API with a Motion fallback.
  - Shared-element morphs: a workout card expands into the session screen, an exercise thumbnail into the 3D player, a stat tile into its detail chart.
  - Direction-aware slides for tab vs drill-down navigation.
- Bottom tab bar: an animated active pill (`layoutId`), icon morph and spring on tap; hides on scroll down and reappears on scroll up.
- Sheets and dialogs: drag to dismiss with velocity-based snapping, a backdrop blur that follows the drag, focus trapped while open.
- Pull-to-refresh with a custom indicator, and swipe gestures between exercises in workout mode.

### Micro-interactions (each a reusable primitive)
- **Buttons:** press scale (0.97) with a spring release, a glow on the primary CTA, and a loading state that morphs label → spinner → ✓.
- **Controls:** spring toggle knobs, SVG check path draw, chip select pop.
- **Values:** number tickers that count up; progress rings that fill on mount and update.
- **Workout feedback:** set completion with a check morph, haptics (`navigator.vibrate` where supported) and the row collapsing to done; a circular rest timer that shifts color at 10 s and 3 s and pulses at zero.
- **Celebrations:** lightweight canvas confetti for finished workouts, PRs and milestones; a badge reveal with 3D tilt; a "streak flame".
- **Forms:** floating labels, inline validation with a soft shake on error, success ticks, a password-strength meter, an animated onboarding step indicator.
- **Desktop:** card lift with a cursor-following spotlight, magnetic primary buttons, visible animated focus rings.
- **Toasts:** stacked and swipeable, with undo (for example, undoing a deleted set).

### Loading, skeletons and optimistic UI
- A skeleton family with a CSS-only shimmer, shaped like each screen's real layout (Today card, plan week, library grid, progress charts, profile). Skeletons cross-fade into content with no layout shift.
- Route Suspense boundaries wait about 150 ms before showing a skeleton and keep it a minimum time once shown, to avoid flicker.
- **Branded loaders:**
  - app boot: the logo mark drawing in
  - 3D player: the mannequin assembling from primitives
  - plan generation: the multi-stage narrative loader driven by real job stages, ending in a reveal where session cards fly in and stagger into the week view
- **Charts:** lines draw in, bars grow from the baseline, values tween when the range changes, and a crosshair tooltip follows hover or touch.
- **Optimistic UI:** logging, swaps and settings update instantly and roll back with a toast on error. Offline mode shows a subtle banner, and queued actions show a syncing indicator.

### States, layout and accessibility
- Every screen has designed empty, loading, error and offline states. Empty states use SVG illustrations drawn in code and a clear next action.
- **Mobile-first:** bottom tabs (Today · Plan · Coach · Progress · Profile, with the Library reached from Plan and Today) and a sidebar on desktop; safe-area insets; 44 px touch targets; CTAs in the thumb zone; native-feeling status bar color and overscroll in the installed PWA.
- **Accessibility (WCAG 2.2 AA):** semantic landmarks, Radix keyboard support, ARIA live regions for timers and toasts, sufficient contrast in both themes.
- **Performance budget:** initial JS ≤ 180 KB gzip (3D and charts split out), LCP < 2.0 s on mid-range mobile, INP < 200 ms, animations at 60 fps.
- **Paywall:** respectful. An animated feature comparison with the yearly plan highlighted. It never interrupts a workout in progress.

**Libraries:** Motion, the View Transitions API, Radix UI, vaul (drag sheets), sonner (toasts), canvas-confetti. All self-hosted and compatible with the CSP.

---

## Implementation phases
Each phase is committed and pushed to `claude/nifty-keller-gusk62`, and each ends with something usable.

1. **Scaffold.** npm-workspaces monorepo (`apps/web`, `packages/domain`, `supabase`) with the folder skeleton, path aliases, ESLint boundary rules, Prettier, Husky, CI (lint, typecheck, build, audit, CodeQL, gitleaks), `docs/ARCHITECTURE.md`, `CLAUDE.md` and README.
2. **Design and motion system.** Tokens, themes, motion tokens, all primitives and micro-interactions, the skeleton family, branded loaders, sheets, toasts, the transition framework and the app shell with animated navigation, all on the `/design` showcase.
3. **Supabase foundation and onboarding.** Migrations with RLS, generated DB types, auth screens (email, OAuth, MFA, Turnstile), profile, and the full onboarding wizard with the body-map injury picker and PAR-Q+ screen.
4. **Exercise catalog and 3D.** The catalog with stress tags, the seed generator, the safety engine and substitutions, the mannequin, player and PoseEditor, the first animation set, and the library pages with filters.
5. **Plan engine.** `fallbackPlanner`, `validatePlan`, the async `generate-plan` function (job table, Realtime stages, Claude, validation, fallback), the generation loader and reveal, and the Plan and Today screens.
6. **Workout mode.** Guided session, set logging, rest timer, offline queue and sync, pain-flag swaps. **Milestone: the free core loop works end to end** (onboard → plan → train).
7. **Progress page.** Aggregation views, every chart, milestones and badges.
8. **Automation and notifications.** `adapt-plans` and `send-notifications` crons, Web Push (VAPID), service worker, notification settings, iOS install guidance.
9. **AI coach.** Coach tables and RLS, the context-snapshot builder, `coach-chat` (streaming, tool calls for plan proposals), the proposal approval flow with server-side safety re-validation, the weekly check-in after `adapt-plans`, proactive triggers in the notifications run, coach memory, the Coach tab UI, and the `ai_coach` / `coach_plan_changes` features in the tier matrix (Free gets a weekly message allowance).
10. **Nutrition tracking.** Food catalog and seed, the barcode lookup function, food logs with offline sync, the `nutrition` domain module (targets and guardrails), the Nutrition tab with fast gram entry, saved meals, weekly views, and nutrition context for the coach and block renewal.
11. **Admin console.** `admin_users` and `is_admin()`, the append-only `admin_audit_log`, aggregation RPCs with small-group suppression, the `/admin` route group (overview, training health, engagement, cost and reliability, user lookup with recorded access, audit log) with MFA required.
12. **Billing.** Stripe Checkout, Portal and webhook, entitlements, the paywall and feature gating across the app.
13. **Hardening and launch.** Security headers, data export and account deletion, privacy policy and disclaimer pages, a `/security-review` pass, the remaining animations, and the Cloudflare Pages deploy workflow.

---

## What you need to provide
These cannot be created from this session:
- **Supabase** project: URL, anon key, and the service-role key (stored only as a Supabase secret)
- **Anthropic** API key (Supabase secret)
- **Stripe** account: secret key, webhook secret, price IDs for monthly and yearly
- **Cloudflare** account: API token and account ID (as GitHub secrets) and a Turnstile site key and secret
- **Google** OAuth client, and an **Apple** Developer account for Sign in with Apple
- **SMTP** provider credentials for auth emails (for example Resend)

VAPID keys are generated during setup. `.env.example` and a step-by-step `docs/SETUP.md` are included. Until the keys exist, the app runs locally against the local Supabase stack, with the Claude call replaced by the rule-based planner.
