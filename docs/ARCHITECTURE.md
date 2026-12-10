# Hayde architecture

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
├─ catalog/        exercises per activity · stressTags
├─ safety/         contraindications · filterAllowedExercises · substitutions
├─ progression/    overload · deload
├─ planner/        fallbackPlanner · templates/ · validatePlan
├─ schemas/        zod: profile · plan · logs
└─ entitlements/   tiers · features (the one feature matrix)
```

It is imported by Vite (via the alias) and by Deno (via `supabase/functions/deno.json`). For that to
work, **relative imports inside the package keep their `.ts` extension**. The exercise catalog in code
is the single source of truth: `scripts/seed-catalog.ts` generates the database seed from it.

## Backend (`supabase`)

```
supabase/
├─ config.toml
├─ migrations/   YYYYMMDDHHMMSS_<verb>_<subject>.sql, one concern each, RLS next to its table
├─ seeds/        exercises.sql (generated) · dev_users.sql (local only)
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
