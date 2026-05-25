## Package manager

Use **bun** for all installs, scripts, and workspace commands. Never use npm, yarn, or npx. Use `bunx` instead of `npx` for one-off package execution (e.g. `bunx shadcn@latest`, `bunx create-next-app`).

## Agent skills

### Issue tracker

Issues and PRDs are tracked in GitHub Issues for `manghat/boundless`. See `docs/agents/issue-tracker.md`.

Before creating, refining, or picking up implementation issues, read `docs/architecture/stack-freeze.md` and follow the frozen stack.

### Triage labels

Use the default five-label triage vocabulary. See `docs/agents/triage-labels.md`.

### Domain docs

This repo uses a single-context domain docs layout. See `docs/agents/domain.md`.

### Completing work

All issue work lands on `master` via a pull request with `Closes #<N>` in the body. Never push directly to `master`. See `docs/agents/completing-work.md`.
