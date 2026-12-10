# Hayde

Injury-aware training plans that adapt as you train. Set a goal, record injuries, and get a
personalized, safe plan for strength, running, yoga, Pilates, HIIT and mobility, with a 3D demo
for every exercise.

> Status: **Phase 2 (design and motion system)** of the build plan in [`PLAN.md`](./PLAN.md).

## Stack

React 19 · TypeScript · Vite · Tailwind CSS v4 · Supabase (Postgres + RLS, Auth, Edge Functions) ·
Claude API · Stripe · Web Push · Cloudflare Pages.

## Getting started

Requirements: Node 22.12+ and npm 10+. The Supabase CLI and Deno are needed from Phase 3 onward.

```bash
npm install
cp .env.example apps/web/.env.local   # optional until Phase 3
npm run dev                            # http://localhost:5173
```

In development, `/design` shows every token, primitive and motion pattern (see
[`docs/DESIGN.md`](./docs/DESIGN.md)).

| Script              | What it does                         |
| ------------------- | ------------------------------------ |
| `npm run dev`       | Start the web app                    |
| `npm run build`     | Typecheck and build `apps/web`       |
| `npm run lint`      | ESLint (architecture rules included) |
| `npm run typecheck` | `tsc` across all workspaces          |
| `npm run check`     | Lint + typecheck + Prettier check    |
| `npm run format`    | Format everything with Prettier      |

## Repository layout

```
apps/web/          React PWA
packages/domain/   shared business logic (web + Edge Functions)
supabase/          migrations, seeds, Edge Functions
scripts/           codegen and setup scripts
docs/              architecture, setup, security, design docs
```

See [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) for layers, import boundaries and conventions.

## Disclaimer

Hayde provides general fitness guidance and is not medical advice.
