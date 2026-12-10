# CLAUDE.md

Read `README.md` first: layout, setup, commands and environment variables.

## Gotchas
- The API serves every route under the global `api` prefix (`apps/api/src/main.ts`). Controllers must not repeat it.
- The web app calls relative `/api/...` URLs: Vite proxies them in dev, and in production (`NODE_ENV=production`) the API serves the web build itself (`apps/api/src/main.ts`). There is no CORS; don't hardcode the API origin in the web app.
- The single `.env` lives at the repo root. The API loads it in `apps/api/src/load-env.ts`, which must stay the first import of `main.ts`; Vite loads it with `envDir` in `vite.config.ts`. Document new variables in `.env.example` and the README.
- Types used by both apps (API request/response shapes) live in `packages/shared` (`@repo/shared`). Never redefine them in an app.
- `@repo/shared` is types only: it has no build step and nothing from it exists at runtime (the API compiles to CommonJS and can't load it). Export types from it, never values, and import them with `import type`.
- Relative imports inside `packages/shared` need a `.js` extension (`./health.js`): the API type-checks it with `nodenext` resolution.
- `web` is ESM and requires `import type` for type-only imports; `api` compiles to CommonJS with Nest decorators.
- New dependencies with install scripts must be allowed in `pnpm-workspace.yaml`.
- To add an app to `pnpm dev` or `pnpm start`, add it to the `allApps` array in `scripts/dev.mjs`, listing those scripts in its `scripts` field.

## Rules
- No test runner, linter or formatter yet. Run `pnpm typecheck` before considering a task done.
- Use 2-space indentation.
- Ask before adding dependencies or test/lint tooling.
- Never commit `.env` files or secrets.
