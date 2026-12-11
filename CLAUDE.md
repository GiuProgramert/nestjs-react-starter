# CLAUDE.md

Read `README.md` first: layout, setup, commands and environment variables.

## Gotchas
- The API serves every route under the global `api` prefix (`apps/api/src/main.ts`). Controllers must not repeat it.
- The web app calls relative `/api/...` URLs: Vite proxies them in dev, and in production (`NODE_ENV=production`) the API serves the web build itself (`apps/api/src/main.ts`). There is no CORS; don't hardcode the API origin in the web app.
- The single `.env` lives at the repo root. The API loads it in `apps/api/src/load-env.ts`, which must stay the first import of `main.ts`; Vite loads it with `envDir` in `vite.config.ts`. Document new variables in `.env.example` and the README.
- Code used by both apps (API request/response types, constants, helpers) lives in `packages/shared` (`@repo/shared`). Never redefine it in an app. It runs in the browser and in Node: no DOM or Node APIs.
- Apps type-check and bundle `@repo/shared` from source (`@repo/source` export condition). Only the API at runtime loads its compiled `dist`: an ES module that the CommonJS API `require`s, so no top-level `await` in it. If the API can't find `@repo/shared` at runtime, run `pnpm --filter @repo/shared build`.
- Inside `packages/shared`, relative imports need a `.js` extension (`./health.js`) and it compiles with `nodenext`. Re-export type-only files with `export type *`.
- `web` is ESM and requires `import type` for type-only imports; `api` compiles to CommonJS with Nest decorators.
- ESLint runs once from the root (`eslint.config.js`, dependencies in the root `package.json`), not per app. Its TypeScript rules are type-aware, so a new `.ts` file must be included by some tsconfig or linting fails.
- New dependencies with install scripts must be allowed in `pnpm-workspace.yaml`.
- To add an app to `pnpm dev` or `pnpm start`, add it to the `allApps` array in `scripts/dev.mjs`, listing those scripts in its `scripts` field.

## Rules
- No test runner or formatter yet. Run `pnpm lint` and `pnpm typecheck` before considering a task done.
- Use 2-space indentation.
- Ask before adding dependencies or test/lint tooling.
- Never commit `.env` files or secrets.
