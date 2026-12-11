# CLAUDE.md

Hayde is an injury-aware, AI-assisted training PWA. The full product plan is in `PLAN.md`, and the
architecture contract is in `docs/ARCHITECTURE.md`. Read that file before adding code.

## Commands

```bash
npm run dev         # apps/web on :5173
npm run check       # lint + typecheck + format check: must pass before every commit
npm run build
npm run db:catalog  # after changing the exercise catalog: writes a new upsert migration
```

There are no test suites by design. Do not add test tooling.

## Rules that matter most

- **Layers** (lint-enforced): `app → features → modules → design/shared → domain`. Import other
  features and modules only through their `index.ts`. `design` may import only `shared/utils`.
- **`packages/domain` is pure TS.** It allows only relative imports (with `.ts` extensions, for Deno) and
  `zod`. It holds the exercise catalog, safety engine, planner, schemas and the tier/feature matrix,
  and is shared by web and Edge Functions.
- **Safety is deterministic.** The AI only picks from the safety engine's allowlist; a validator
  checks its output, and the rule-based planner is the fallback. Never gate safety behind a tier.
- **The server enforces, the UI mirrors.** Entitlements, ownership and rate limits live in RLS and
  Edge Functions.
- **Data flow:** `api/*.api.ts` → `*.queries.ts` → components. Only `shared/api/supabaseClient.ts`
  imports supabase-js.
- **Edge Functions:** `index → handler → service → repository`. Use `userClient`; `adminClient` only
  in cron, webhook and delete-account functions.
- **Migrations are append-only**, with RLS in the same migration as the table.
- Named exports only (default exports only for route pages and config files). One component per
  file, colocated, with folder `index.ts`. About 250 lines max per file.
- All UI strings go through `t()` (`@shared/i18n/t`). No `dangerouslySetInnerHTML`.
- UI work follows the `frontend-design` skill (`.claude/skills/frontend-design`) and the identity in
  `docs/DESIGN.md`: tokens and `type-*` utilities, no all-caps labels, one care tape per screen.
- Animate only `transform`/`opacity`, use motion tokens from `design/motion`, and respect reduced motion.
- 3D demos are keyframe data (`modules/exercise-player/animations/*.anim.ts`, registered in
  `registry.ts`); author them in the dev-only `/dev/pose-editor`. three.js loads only lazily.
- Secrets never go in `VITE_*` variables or the repo.
- Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, …).
