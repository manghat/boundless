# @broadly/db

Typed persistence boundary for Broadly Learning. Owns the Drizzle schema, migrations, and Postgres repositories. Application code should depend on the exported types and repository interfaces, not on `drizzle-orm` directly (per the stack freeze).

## Provider

Hosted Postgres is Neon. Local development can use Neon branches or any Postgres instance reachable from `DATABASE_URL`. The connection helper uses `drizzle-orm/neon-serverless` but the repository surface returns standard typed values — no Neon-specific APIs leak past this package.

## Migrations

Migration files live in [`migrations/`](./migrations) and are committed to Git.

`DATABASE_URL` is read from the repo-root `.env` file (see `.env.example`). The migrate script passes `--env-file=../../.env` so it works regardless of where it's invoked from.

```bash
# Generate a new migration from schema changes
bun run --filter @broadly/db db:generate

# Apply pending migrations (reads DATABASE_URL from root .env)
bun run --filter @broadly/db db:migrate
```

The migration entrypoint (`src/migrate.ts`) is exported as `runMigrations(...)` for programmatic use (tests, scripts, worker startup).

## Repositories

- `createLearningResourceImportStore(env)` — returns the Drizzle-backed store when `DATABASE_URL` is set, otherwise an in-memory store suitable for tests and prototypes.
- `readWorkspaceProjection(ctx, loader)` — enforces workspace-scoped reads against an `AuthContext` and returns typed errors for missing or mismatched scope.
