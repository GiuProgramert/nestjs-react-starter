# React + NestJS monorepo

pnpm workspace with a NestJS API and a React (Vite) frontend, both in TypeScript.

```
apps/
  api/   NestJS backend   → http://localhost:3000/api
  web/   React + Vite     → http://localhost:5173
scripts/
  dev.mjs   starts both apps in dev mode with prefixed logs
```

## Getting started

```bash
pnpm install
pnpm dev          # runs node scripts/dev.mjs → API + web with hot reload
```

Open http://localhost:5173. The page calls `/api/health`, which Vite proxies to the NestJS API.

`Ctrl+C` stops both apps. If either app crashes, the other one is stopped too.

## Scripts (root)

| Command          | Description                          |
| ---------------- | ------------------------------------ |
| `pnpm dev`       | Start API + web in watch mode        |
| `pnpm build`     | Build both apps (`apps/*/dist`)      |
| `pnpm typecheck` | Type-check both apps                 |

Run a script in one app only: `pnpm --filter api <script>` / `pnpm --filter web <script>`.
Add a dependency: `pnpm --filter api add <pkg>`.

## Environment variables

| Variable     | App | Default                 |
| ------------ | --- | ----------------------- |
| `PORT`       | api | `3000`                  |
| `WEB_ORIGIN` | api | `http://localhost:5173` (CORS) |
| `API_URL`    | web | `http://localhost:3000` (Vite dev proxy target) |
