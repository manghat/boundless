# Contributing to Broadly

Thanks for looking. Broadly is early and run by one person, so open an issue before starting anything large.

## Before you open a pull request

Use [Bun](https://bun.sh) for everything (`bun install`, `bun run`, `bunx`), never npm, yarn or npx. From the repo root:

```sh
bun run typecheck
bun run test
```

Both must pass. Tests named `*.db.test.ts` need `DEV_DATABASE_URL` set to a database you don't mind writing to (they roll back); they are skipped without it. Never point tests or a local run at a production `DATABASE_URL`.

Schema changes: edit `apps/web/lib/db/schema.ts`, then run `bun run db:generate` and `bun run db:migrate` inside `apps/web`, and commit the generated migration.

## Words

Domain words come from [`GLOSSARY.md`](GLOSSARY.md). Use its terms in code, copy, issues and docs, and avoid the words it lists under _Avoid_. If you need a new concept, add it to the glossary in the same pull request.

## Prompt and teaching changes

A change to a tutor prompt (its prompt version in `apps/web/lib/ai/prompts.ts`) or to the teaching policy has to pass the eval gate described in [`docs/evals/README.md`](docs/evals/README.md):

- Run the harness from a committed tree.
- Commit the report and its run folder (`docs/evals/runs/<report name>/`: the eval set, transcripts and graded items), and link the report from the pull request.
- Never edit hand labels or hand-written cases to make a run pass. A new set of cases goes in a new file.

Runs are kept so a new model can be tested on the same material later.

## Pull requests

- Branch from `master` and open a pull request against `master`. Never push to `master` directly.
- If the work closes an issue, put `Closes #<N>` in the pull request body.

By contributing you agree that your contribution is licensed under the [AGPL-3.0](LICENSE), the licence of this project.
