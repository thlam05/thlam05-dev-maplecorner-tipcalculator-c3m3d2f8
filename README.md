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

## Setup

```bash
npm install
cp .env.example .env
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

Builds and runs the app (API + built web) together. No local Node needed.

```bash
docker compose up --build
# open http://localhost:5000
```

The `app` container serves the API and the web bundle from a single Express process.

## On Fleet Control

The fleet runs this app as containers in the coordinator's private docker: `bin/run`
runs fleet.conf's `DOCKER_BUILD_CMD` / `DOCKER_START_CMD` (`docker compose build`, then
`docker compose up`), with `$PORT` published. Without docker,
`FLEET_RUNTIME=process bin/run` installs, builds and starts it as a plain Node process.
The app stores no data, so it needs no database.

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

## Coverage

```bash
npm test --workspaces --if-present -- --coverage --coverage.reporter=lcov
```

Each workspace with tests (`apps/api`, `apps/web`, `packages/shared`) writes
`coverage/lcov.info` and fails the run if lines, statements, functions or branches drop
below 90%. The thresholds live in each workspace's Vitest config, and the Code scan
workflow runs the same command, so the gate applies there too. Sonar reads the three
`lcov.info` files listed in `sonar-project.properties`.

## Claude Code skills

`.claude/skills/` ships project skills that Claude Code loads automatically in this repo
(and in repos created from it):

- **replit-to-fleet** — migrate a Replit pnpm-workspace app onto this scaffold, make it
  boot outside Replit, and add the Fleet Control run contract. Ask Claude to "migrate
  <path-to-replit-app> onto the scaffold".

## Adding to the contract

1. Add/extend a schema in `packages/shared/src/index.ts`.
2. Use it in an API route (`safeParse`) and in the web client (typed `api` calls).
