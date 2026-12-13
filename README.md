# React + NestJS monorepo

pnpm workspace with a NestJS API and a React (Vite) frontend, both in TypeScript.

```
apps/
  api/   NestJS backend   → http://localhost:3000/api
  web/   React + Vite     → http://localhost:5173
packages/
  shared/  @repo/shared: types, constants and helpers shared by api and web
scripts/
  dev.mjs   runs a script in the apps together with prefixed logs (pnpm dev / pnpm start)
```

## Create a project from this template

This repo is a template: start each project with its own git history instead of working in a clone of it, which would keep this repo's commits and `origin`.

```bash
git clone --depth 1 https://github.com/GiuProgramert/nestjs-react-starter.git my-app
cd my-app
rm -rf .git            # drop the template's history and remote
git init -b main
```

Then set `name` in the root `package.json`, commit, and connect your own empty repo:

```bash
git add -A && git commit -m "Initial commit"
git remote add origin <your-repo-url>
git push -u origin main
```

### With an AI agent

Create an empty folder with your project's name and open your coding agent (Claude Code, Cursor, etc.) inside it:

```bash
mkdir my-app && cd my-app   # use your project's name
```

Then paste this prompt as it is. The agent sets the project up in that folder and names it after the folder:

```text
Set up a new project in the current directory from the template https://github.com/GiuProgramert/nestjs-react-starter.git. Put the files directly in the current directory, not in a subfolder. The project's name is the name of the current directory. It must be an independent git repo, not a clone linked to the template:

1. Check that git, Node.js (^20.19.0 or >=22.12.0) and pnpm are installed. If any is missing, tell me before installing anything.
2. Check that the current directory is empty, including hidden files. If it isn't, stop, tell me what it contains and ask me how to continue. Otherwise run `git clone --depth 1 https://github.com/GiuProgramert/nestjs-react-starter.git .` (the final dot clones into the current directory).
3. Delete the .git folder that the clone created in the current directory (only that one) and run `git init -b main`, so the project doesn't keep the template's history or remote.
4. Read README.md and CLAUDE.md. Set "name" in the root package.json to the project's name (lowercase, with hyphens instead of spaces), change the README title to the project's name, and remove the README section "Create a project from this template".
5. Run `pnpm install`, then copy .env.example to .env. Never commit .env.
6. Run `pnpm lint` and `pnpm typecheck`.
7. Run `pnpm dev` in the background and check that http://localhost:5173/api/health returns status "ok" (retry for up to 30 seconds while the API starts), then stop it. If a port is busy, tell me instead of stopping the other process.
8. Check that .env is not staged, then commit everything as "Initial commit". Don't create a remote repo or push: ask me for my repo's URL first.
9. Give me a short summary: what works, what failed, and how to start the app. Remind me to set DATABASE_URL in .env before using the database.
```

## Getting started

```bash
pnpm install
cp .env.example .env   # then set DATABASE_URL (see "Database")
pnpm dev               # runs node scripts/dev.mjs → API + web with hot reload
```

Open http://localhost:5173. The page calls `/api/health`, which Vite proxies to the NestJS API.

`Ctrl+C` stops both apps. If either app crashes, the other one is stopped too.

## Shared code

Code used by both apps (API request and response types, constants, helpers) lives in `packages/shared/src`. Both apps depend on it as `"@repo/shared": "workspace:*"`:

```ts
import { API_PREFIX, type HealthResponse } from "@repo/shared";
```

To add something, create or edit a file in `packages/shared/src` and re-export it from `src/index.ts`: `export * from "./my-file.js";` for values, `export type * from "./my-file.js";` for type-only files. Relative imports need the `.js` extension.

It runs in both the browser and Node, so it can't use DOM or Node APIs (its `tsconfig.json` includes neither).

How it's resolved:

- Type-checking (both apps) and the web app (Vite, dev and build) use the TypeScript source directly, through the package's `@repo/source` export condition (`customConditions` in the apps' tsconfigs, `resolve.conditions` in `vite.config.ts`).
- The API at runtime loads the compiled `packages/shared/dist` (ES modules, loaded by the CommonJS API through `require`). `pnpm build` builds it before the apps; `pnpm dev` builds it once and then rebuilds it on change, which restarts the API.

## Routing (web)

The web app uses [TanStack Router](https://tanstack.com/router) with [file-based routing](https://tanstack.com/router/latest/docs/routing/file-based-routing): each file in `apps/web/src/routes` is a route, and `__root.tsx` is the layout around every page.

`apps/web/src/routeTree.gen.ts` is generated from that folder by `pnpm dev` and `pnpm build`. Don't edit it, but commit it along with route changes: `pnpm typecheck` and `pnpm lint` need it and don't run Vite.

## Styles (web)

The web app uses [Tailwind CSS](https://tailwindcss.com) v4 through its Vite plugin (`vite.config.ts`); there is no `tailwind.config.js`. `apps/web/src/index.css` imports it (`@import "tailwindcss";`); add theme values there with `@theme` and global styles in `@layer base`. Style components with utility classes in `className`. Tailwind finds the classes by scanning the source, so write class names out in full (`text-red-600`, not `` `text-${color}-600` ``).

Its base styles (Preflight) reset browser defaults: headings, lists and links have no size, bullets or color until you add classes. `dark:` classes follow the OS setting.

## Database (api)

The API uses [Drizzle ORM](https://orm.drizzle.team) with PostgreSQL, through [`@nestjs/drizzle`](https://docs.nestjs.com/data/drizzle) and the `pg` driver. `drizzle-orm` and `drizzle-kit` are v1 release candidates, the version the Nest docs use: keep both on the same version.

| File in `apps/api`  | Purpose                                                      |
| ------------------- | ------------------------------------------------------------ |
| `src/db/schema.ts`  | The tables and their row types (empty for now)               |
| `src/app.module.ts` | Registers the connection with `DrizzleModule.forRoot()`      |
| `drizzle.config.ts` | drizzle-kit configuration (migrations, studio)               |
| `drizzle/`          | Generated SQL migrations: commit them                        |

Create the PostgreSQL database yourself and set `DATABASE_URL` in `.env`. After every change to `schema.ts`, run `pnpm db:generate` to write the SQL migration, then `pnpm db:migrate` to apply it. The API doesn't apply migrations when it starts.

Each feature that uses the database has a repository (`src/<feature>/<feature>.repository.ts`) with its queries: controller → service → repository. Only repositories inject the database; no module import is needed:

```ts
@Injectable()
export class PostsRepository {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}
}
```

## Scripts (root)

| Command          | Description                          |
| ---------------- | ------------------------------------ |
| `pnpm dev`       | Start shared + API + web in watch mode |
| `pnpm build`     | Build shared, then both apps (`*/*/dist`) |
| `pnpm start`     | Run the build in production mode: the API serves the web app and `/api` on http://localhost:3000 |
| `pnpm typecheck` | Type-check shared and both apps      |
| `pnpm lint`      | Lint the whole repo with ESLint (`eslint.config.js`) |
| `pnpm db:generate` | Write a SQL migration from the changes in the schema |
| `pnpm db:migrate` | Apply the pending migrations to the database |
| `pnpm db:studio` | Browse the database with Drizzle Studio |

Linting is configured once at the root, in `eslint.config.js`: typescript-eslint's type-aware recommended rules for all TypeScript (each file checked with the tsconfig that includes it), plus React Hooks and React Refresh rules in `apps/web/src`. Lint one folder with `pnpm lint apps/api`.

Run a script in one app only: `pnpm --filter api <script>` / `pnpm --filter web <script>`.
Add a dependency: `pnpm --filter api add <pkg>`.

`pnpm --filter web preview` serves the web build alone on http://localhost:4173 (`vite preview`, proxies `/api` to the API).

## Production

`pnpm build`, then `pnpm start` (or `NODE_ENV=production node apps/api/dist/main.js`). With `NODE_ENV=production` the API also serves `apps/web/dist`: the web app and the API share one origin, so the relative `/api` URLs work without CORS. Page routes the API doesn't know return `index.html`, for client-side routing. The API finds the web build at `../../web/dist` relative to its own `dist`, so deploy both `dist` folders keeping the `apps/` layout, along with `packages/shared/dist` and the installed `node_modules`.

Apply the migrations with `pnpm db:migrate` before starting a new version. It needs the dev dependencies and the `apps/api` sources, so run it from a full checkout with `DATABASE_URL` pointing to the production database.

## Environment variables

Copy `.env.example` to `.env` at the repo root (git-ignored). Both apps read it: the API in `apps/api/src/load-env.ts`, Vite in `apps/web/vite.config.ts`. Variables already set in the shell take priority over the file.

| Variable   | App | Default                 |
| ---------- | --- | ----------------------- |
| `PORT`     | api | `3000`                  |
| `NODE_ENV` | api | unset; `production` (set by `pnpm start`) makes the API serve the web build |
| `DATABASE_URL` | api | none: PostgreSQL connection URL, required to use the database |
| `API_URL`  | web | `http://localhost:3000` (Vite proxy target, dev and preview) |

The web client only sees variables prefixed with `VITE_` (`import.meta.env.VITE_*`), also read from the root `.env`.
