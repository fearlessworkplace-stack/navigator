# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Structure

```text
artifacts-monorepo/
├── artifacts/              # Deployable applications
│   └── api-server/         # Express API server
├── lib/                    # Shared libraries
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/                # Utility scripts (single workspace package)
│   └── src/                # Individual .ts scripts, run via `pnpm --filter @workspace/scripts run <script>`
├── pnpm-workspace.yaml     # pnpm workspace (artifacts/*, lib/*, lib/integrations/*, scripts)
├── tsconfig.base.json      # Shared TS options (composite, bundler resolution, es2022)
├── tsconfig.json           # Root TS project references
└── package.json            # Root package with hoisted devDeps
```

## TypeScript & Composite Projects

Every package extends `tsconfig.base.json` which sets `composite: true`. The root `tsconfig.json` lists all packages as project references. This means:

- **Always typecheck from the root** — run `pnpm run typecheck` (which runs `tsc --build --emitDeclarationOnly`). This builds the full dependency graph so that cross-package imports resolve correctly. Running `tsc` inside a single package will fail if its dependencies haven't been built yet.
- **`emitDeclarationOnly`** — we only emit `.d.ts` files during typecheck; actual JS bundling is handled by esbuild/tsx/vite...etc, not `tsc`.
- **Project references** — when package A depends on package B, A's `tsconfig.json` must list B in its `references` array. `tsc --build` uses this to determine build order and skip up-to-date packages.

## Root Scripts

- `pnpm run build` — runs `typecheck` first, then recursively runs `build` in all packages that define it
- `pnpm run typecheck` — runs `tsc --build --emitDeclarationOnly` using project references

## Packages

### `artifacts/api-server` (`@workspace/api-server`)

Express 5 API server. Routes live in `src/routes/` and use `@workspace/api-zod` for request and response validation and `@workspace/db` for persistence.

- Entry: `src/index.ts` — reads `PORT`, starts Express
- App setup: `src/app.ts` — mounts CORS, JSON/urlencoded parsing, routes at `/api`
- Routes: `src/routes/index.ts` mounts sub-routers; `src/routes/health.ts` exposes `GET /health` (full path: `/api/health`)
- Depends on: `@workspace/db`, `@workspace/api-zod`
- `pnpm --filter @workspace/api-server run dev` — run the dev server
- `pnpm --filter @workspace/api-server run build` — production esbuild bundle (`dist/index.cjs`)
- Build bundles an allowlist of deps (express, cors, pg, drizzle-orm, zod, etc.) and externalizes the rest

### `lib/db` (`@workspace/db`)

Database layer using Drizzle ORM with PostgreSQL. Exports a Drizzle client instance and schema models.

- `src/index.ts` — creates a `Pool` + Drizzle instance, exports schema
- `src/schema/index.ts` — barrel re-export of all models
- `src/schema/<modelname>.ts` — table definitions with `drizzle-zod` insert schemas (no models definitions exist right now)
- `drizzle.config.ts` — Drizzle Kit config (requires `DATABASE_URL`, automatically provided by Replit)
- Exports: `.` (pool, db, schema), `./schema` (schema only)

Production migrations are handled by Replit when publishing. In development, we just use `pnpm --filter @workspace/db run push`, and we fallback to `pnpm --filter @workspace/db run push-force`.

### `lib/api-spec` (`@workspace/api-spec`)

Owns the OpenAPI 3.1 spec (`openapi.yaml`) and the Orval config (`orval.config.ts`). Running codegen produces output into two sibling packages:

1. `lib/api-client-react/src/generated/` — React Query hooks + fetch client
2. `lib/api-zod/src/generated/` — Zod schemas

Run codegen: `pnpm --filter @workspace/api-spec run codegen`

### `lib/api-zod` (`@workspace/api-zod`)

Generated Zod schemas from the OpenAPI spec (e.g. `HealthCheckResponse`). Used by `api-server` for response validation.

### `lib/api-client-react` (`@workspace/api-client-react`)

Generated React Query hooks and fetch client from the OpenAPI spec (e.g. `useHealthCheck`, `healthCheck`).

### `scripts` (`@workspace/scripts`)

Utility scripts package. Each script is a `.ts` file in `src/` with a corresponding npm script in `package.json`. Run scripts via `pnpm --filter @workspace/scripts run <script>`. Scripts can import any workspace package (e.g., `@workspace/db`) by adding it as a dependency in `scripts/package.json`.

## Fearless Workplace App

### Database Tables
- `patterns` — 137 workplace behavior patterns (7 buckets)
- `symptoms` — symptom descriptions mapped to pattern IDs
- `assessment_questions` — 32 assessment questions across 4 batches, covering all 137 patterns
- `users` — registered users (JWT auth, hasPaid flag)
- `events` — usage analytics events (pattern_view, search, assessment_start, assessment_complete)
- `political_skills` — 33 political skills across 4 Ferris dimensions
- `psi_results` — PSI assessment results per user (networking, interpersonal, astuteness, sincerity scores)
- `assessment_results` — saved workplace behavior assessment results per user

### Pages & Routes
- `/` — Landing page (public)
- `/login`, `/register` — Auth pages
- `/dashboard` — Home with 4 action cards (Assessment, Library, Skill Builder, PSI Assessment)
- `/library` — Searchable pattern library (137 behaviors, filter by symptom)
- `/library/pattern/:slug` — Pattern detail with tactics + scripts
- `/az-index` — A-Z alphabetical index
- `/assessment` — 32-question batched assessment
- `/my-results` — Saved assessment results
- `/skill-builder` — 33 political skills browser (filtered by 4 Ferris dimensions)
- `/skill-builder/:slug` — Individual skill detail
- `/psi-assessment` — Political Skills Inventory (18 self-rating questions, 4 dimensions)

### Production Startup (api-server/src/seed.ts + index.ts)
On startup, the server automatically:
1. Runs `ensureSchema()` — creates all tables if they don't exist (idempotent)
2. Runs `seedIfEmpty()` — inserts all 137 patterns, symptoms, 32 questions, 33 political skills if DB is empty

Seed data is bundled into `dist/index.cjs` from `src/seed-data.json`.

### Analytics
- `POST /api/analytics/event` — fire-and-forget event logging (no auth required)
- `GET /api/analytics/summary` — aggregated stats (requires JWT auth)
- Frontend tracking: `src/lib/track.ts` — `track()` utility used in pattern-detail, library, assessment
- Analytics dashboard: `/analytics` route visible to all logged-in users

### Auth
- JWT tokens in localStorage (`fearless_token`)
- Global fetch interceptor in App.tsx injects `Authorization: Bearer` header
- Free access mode: register at `/register` without Stripe (hasPaid set to true automatically)
- Stripe: add `STRIPE_SECRET_KEY` env var to enable payment gate
