# CLAUDE.md

Read `README.md` first: layout, setup, commands and environment variables.

## Gotchas
- The API serves every route under the global `api` prefix (`apps/api/src/main.ts`). Controllers must not repeat it.
- The web app calls relative `/api/...` URLs. Production serving of the web build is not set up.
- No shared package: API response types are duplicated in `apps/web`. Update both in the same change.
- `web` is ESM and requires `import type` for type-only imports; `api` compiles to CommonJS with Nest decorators.
- New dependencies with install scripts must be allowed in `pnpm-workspace.yaml`.
- To add an app to `pnpm dev`, add it to the `apps` array in `scripts/dev.mjs`.

## Rules
- No test runner, linter or formatter yet. Run `pnpm typecheck` before considering a task done.
- Use 2-space indentation.
- Ask before adding dependencies or test/lint tooling.
- Never commit `.env` files or secrets.
