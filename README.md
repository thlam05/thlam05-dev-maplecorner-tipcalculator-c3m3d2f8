# Tip Calculator

A small single-page app that works out the tip and each person's share of a bill.

Enter a bill amount (0.01 to 99,999.99), pick a tip of 10%, 15% or 20% (none is chosen
at load), and enter the number of people (1 to 20). The tip, the total and the amount per
person update live. Invalid input shows an inline message and hides the results. For
example, 100.00 at 15% for 4 people gives a tip of 15.00, a total of 115.00 and 28.75 per
person. Nothing is stored: no cookies, no local storage, no requests to other origins, and
a reload clears the form.

There is no sign-in, so there are no seeded accounts and no `PASSWORD_SEED` to set.

## Hosting

The web app is built to static files in `apps/web/dist`, which the Express server in
`apps/api` serves. It is deployed on a `*.beta.devfab.ai` address.

Built on a TypeScript npm-workspaces starter (React + Vite web, Express API).

## Stack

| Layer      | Choice                                                                        |
| ---------- | ----------------------------------------------------------------------------- |
| Language   | TypeScript (strict)                                                            |
| Frontend   | React 19 + Vite, wouter (routing), TanStack Query                             |
| UI         | Tailwind CSS 4 + every shadcn/ui component, app shell, light/dark themes (see `DESIGN.md`) |
| Forms      | react-hook-form + @hookform/resolvers (Zod)                                    |
| Backend    | Express 5 (helmet, cors, rate-limit, cookie-parser), esbuild bundle, pino      |
| Database   | PostgreSQL + Drizzle ORM (drizzle-kit migrations) + drizzle-zod                |
| Contract   | Zod in `@scaffold/shared`, plus OpenAPI → Orval codegen (Zod + React Query)    |
| Testing    | Vitest, Testing Library + jsdom (web), supertest (API), Playwright (e2e), axe  |
| Formatting | Prettier                                                                       |

## Layout

```
apps/
  api/               Express REST API              (@scaffold/api)
  web/               React SPA                     (@scaffold/web)
packages/
  shared/            Hand-written Zod contract     (@scaffold/shared)
  db/                Drizzle schema + client       (@scaffold/db)
  api-spec/          openapi.yaml + orval.config   (@scaffold/api-spec)
  api-zod/           generated Zod schemas         (@scaffold/api-zod)
  api-client-react/  generated React Query hooks   (@scaffold/api-client-react)
```

The demo app uses the hand-written `@scaffold/shared` + a typed `fetch` client
(`apps/web/src/lib/api.ts`), which mirrors how the source repos actually work.
The OpenAPI/Orval pipeline is wired and generates `@scaffold/api-zod` and
`@scaffold/api-client-react`; use those hooks instead if you prefer spec-first.

## Prerequisites

- Node.js >= 20
- A PostgreSQL database (local or remote): **only if the app stores data** (see
  [Using the database](#using-the-database))

## Setup

```bash
npm install
cp .env.example .env          # set DATABASE_URL if the app uses the database
npm run db:generate           # only with a database: create the SQL migration from the schema
npm run db:migrate            # apply it (or: npm run db:push for prototyping)
```

## Develop

```bash
npm run dev        # runs API (:5000) and web (:5173) together
# or, in two terminals:
npm run dev:api
npm run dev:web
```

The web dev server proxies `/api` to the API, so open http://localhost:5173.

## Build & run

```bash
npm run build      # builds web (dist/) then bundles the API
npm run start      # serves the API, which also serves web/dist if present
```

## Run everything with Docker (one command)

Brings up PostgreSQL and the app (API + built web) together. No local Node or
Postgres needed.

```bash
docker compose --profile local up --build
# open http://localhost:5000
```

The `app` container applies the schema (`db:push`) on startup, then serves the
API and the web bundle from a single Express process. Postgres data persists in
the `pgdata` volume. Stop with `docker compose --profile local down` (add `-v` to wipe the DB).

## On Fleet Control

The fleet runs this app as containers in the coordinator's private docker: `bin/run`
runs fleet.conf's `DOCKER_BUILD_CMD` / `DOCKER_START_CMD` (`docker compose build`, then
`docker compose up`), with `$PORT` published and the workspace's own `DATABASE_URL`
passed through — so the `local` Postgres profile is not started there. Without docker,
`FLEET_RUNTIME=process bin/run` installs, builds and starts it as a plain Node process
(with `DATABASE_URL` when the app uses the database).

## Using the database

The database is optional. The starter app stores nothing, so it runs and ships without
`DATABASE_URL`, and Devfab doesn't ask for one.

When a feature needs to store data:

1. Add `"@scaffold/db": "*"` to `dependencies` in `apps/api/package.json`, then `npm install`.
2. Define tables in `packages/db/src/schema.ts` and use `import { db } from "@scaffold/db"`
   in API routes.
3. That dependency is how Devfab knows the app needs a database: from then on it requires
   `DATABASE_URL` before the app ships, and the start script syncs the schema (`db:push`).

`apps/api/src/database.test.ts` fails if API code imports `@scaffold/db` without step 1, so
an app can't ship with a database it doesn't declare.

## Codegen (optional, spec-first)

```bash
npm run codegen     # regenerate api-zod + api-client-react from packages/api-spec/openapi.yaml
```

## Test / typecheck / format

```bash
npm run typecheck
npm run test                       # Vitest: API (supertest) + web (Testing Library)
npm run test:e2e --workspace @scaffold/web   # Playwright e2e (apps/web/e2e); needs Chromium installed once
npm run format                     # Prettier
```

## Claude Code skills

`.claude/skills/` ships project skills that Claude Code loads automatically in this repo
(and in repos created from it):

- **replit-to-fleet** — migrate a Replit pnpm-workspace app onto this scaffold, make it
  boot outside Replit, and add the Fleet Control run contract. Ask Claude to "migrate
  <path-to-replit-app> onto the scaffold".

## Adding to the contract

1. Add/extend a schema in `packages/shared/src/index.ts`.
2. Use it in an API route (`safeParse`) and in the web client (typed `api` calls).
3. To store it, add a table in `packages/db/src/schema.ts` (and the `@scaffold/db` dependency,
   see [Using the database](#using-the-database)), then `npm run db:generate && npm run db:migrate`.
