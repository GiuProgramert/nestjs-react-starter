# React + NestJS monorepo

pnpm workspace with a NestJS API and a React (Vite) frontend, both in TypeScript.

```
apps/
  api/   NestJS backend   → http://localhost:3000/api
  web/   React + Vite     → http://localhost:5173
packages/
  shared/  @repo/shared: TypeScript types shared by api and web
scripts/
  dev.mjs   runs a script in the apps together with prefixed logs (pnpm dev / pnpm start)
```

## Getting started

```bash
pnpm install
cp .env.example .env   # optional: the defaults work without it
pnpm dev               # runs node scripts/dev.mjs → API + web with hot reload
```

Open http://localhost:5173. The page calls `/api/health`, which Vite proxies to the NestJS API.

`Ctrl+C` stops both apps. If either app crashes, the other one is stopped too.

## Shared types

Types used by both apps, such as API request and response bodies, live in `packages/shared/src`. Both apps depend on it as `"@repo/shared": "workspace:*"`:

```ts
import type { HealthResponse } from "@repo/shared";
```

To add a type, create or edit a file in `packages/shared/src` and re-export it from `src/index.ts` (`export type * from "./my-file.js";`). There's no build step: each app type-checks the source directly. The package only holds types (no runtime values), so `import type` is required.

## Scripts (root)

| Command          | Description                          |
| ---------------- | ------------------------------------ |
| `pnpm dev`       | Start API + web in watch mode        |
| `pnpm build`     | Build both apps (`apps/*/dist`)      |
| `pnpm start`     | Run the build in production mode: the API serves the web app and `/api` on http://localhost:3000 |
| `pnpm typecheck` | Type-check both apps                 |

Run a script in one app only: `pnpm --filter api <script>` / `pnpm --filter web <script>`.
Add a dependency: `pnpm --filter api add <pkg>`.

`pnpm --filter web preview` serves the web build alone on http://localhost:4173 (`vite preview`, proxies `/api` to the API).

## Production

`pnpm build`, then `pnpm start` (or `NODE_ENV=production node apps/api/dist/main.js`). With `NODE_ENV=production` the API also serves `apps/web/dist`: the web app and the API share one origin, so the relative `/api` URLs work without CORS. Page routes the API doesn't know return `index.html`, for client-side routing. The API finds the web build at `../../web/dist` relative to its own `dist`, so deploy both `dist` folders keeping the `apps/` layout.

## Environment variables

Copy `.env.example` to `.env` at the repo root (git-ignored). Both apps read it: the API in `apps/api/src/load-env.ts`, Vite in `apps/web/vite.config.ts`. Variables already set in the shell take priority over the file.

| Variable   | App | Default                 |
| ---------- | --- | ----------------------- |
| `PORT`     | api | `3000`                  |
| `NODE_ENV` | api | unset; `production` (set by `pnpm start`) makes the API serve the web build |
| `API_URL`  | web | `http://localhost:3000` (Vite proxy target, dev and preview) |

The web client only sees variables prefixed with `VITE_` (`import.meta.env.VITE_*`), also read from the root `.env`.
