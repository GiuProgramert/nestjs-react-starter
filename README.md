# React + NestJS monorepo

pnpm workspace with a NestJS API and a React (Vite) frontend, both in TypeScript.

```
apps/
  api/   NestJS backend   → http://localhost:3000/api
  web/   React + Vite     → http://localhost:5173
packages/
  shared/  @repo/shared: TypeScript types shared by api and web
scripts/
  dev.mjs   runs a script (dev or start) in both apps with prefixed logs
```

## Getting started

```bash
pnpm install
pnpm dev          # runs node scripts/dev.mjs → API + web with hot reload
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
| `pnpm start`     | Run the built apps: API on :3000, web on http://localhost:4173 (`vite preview`, proxies `/api`) |
| `pnpm typecheck` | Type-check both apps                 |

Run a script in one app only: `pnpm --filter api <script>` / `pnpm --filter web <script>`.
Add a dependency: `pnpm --filter api add <pkg>`.

## Environment variables

| Variable     | App | Default                 |
| ------------ | --- | ----------------------- |
| `PORT`       | api | `3000`                  |
| `WEB_ORIGIN` | api | `http://localhost:5173` (CORS) |
| `API_URL`    | web | `http://localhost:3000` (Vite proxy target, dev and preview) |
