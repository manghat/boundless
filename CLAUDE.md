## Package manager

Use **bun** for all installs, scripts, and workspace commands. Never use npm, yarn, or npx. Use `bunx` instead of `npx` for one-off package execution.

## Broadly v2

Start with `docs/VISION.md` (product, experience, architecture) and `GLOSSARY.md` (domain language). The shared contract is `apps/web/lib/learning/schemas.ts`. v1 docs and ADRs are archived under `docs/archive/v1/` for history only — they do not bind v2.

- App: `apps/web` (Next.js 16, React 19, Tailwind 4, AI SDK 7 + Gemini, Drizzle on Postgres schema `broadly`, Better Auth: guest sessions to try it, Google sign-in to keep it).
- Dev server: `bun run dev` → http://localhost:3100. Env in `apps/web/.env.local` (see `.env.example`).
- Checks: `bun run typecheck`, `bun run test` (Vitest).
- Evals: keep every eval set and every run's transcripts and items in the repo, so a new model can be tested on them later. See `docs/evals/README.md`.
- Migrations: edit `apps/web/lib/db/schema.ts`, then `bun run db:generate` and `bun run db:migrate` inside `apps/web`.

## Agent skills

### Issue tracker

Issues and PRDs are tracked in GitHub Issues for `manghat/boundless`. See `docs/agents/issue-tracker.md`.

### Triage labels

Use the default five-label triage vocabulary. See `docs/agents/triage-labels.md`.

### Domain docs

This repo uses a single-context domain docs layout. See `docs/agents/domain.md`.

### Completing work

All issue work lands on `master` via a pull request with `Closes #<N>` in the body. Never push directly to `master`. See `docs/agents/completing-work.md`.
