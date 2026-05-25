# Issue tracker: GitHub

Issues and PRDs for this repo live as GitHub issues in `manghat/boundless`. Use the `gh` CLI for all operations.

## Stack alignment

Before creating, refining, or picking up an implementation issue, read `docs/architecture/stack-freeze.md`. Issues must follow the frozen stack and must not introduce deferred stack decisions by implication.

If an issue needs a new production dependency, auth provider, ORM/query builder, deployment target, SSE, broker, graph database, vector store, analytics store, search store, or Python runtime, record that as an explicit stack decision and link the implementation ADR before coding.

## Conventions

- **Create an issue**: `gh issue create --repo manghat/boundless --title "..." --body "..."`
- **Read an issue**: `gh issue view <number> --repo manghat/boundless --comments`, filtering comments by `jq` and also fetching labels.
- **List issues**: `gh issue list --repo manghat/boundless --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'` with appropriate `--label` and `--state` filters.
- **Comment on an issue**: `gh issue comment <number> --repo manghat/boundless --body "..."`
- **Apply / remove labels**: `gh issue edit <number> --repo manghat/boundless --add-label "..."` / `--remove-label "..."`
- **Close**: `gh issue close <number> --repo manghat/boundless --comment "..."`

Use `--repo manghat/boundless` explicitly unless the local git remote has already been configured to point at that repository.

## When a skill says "publish to the issue tracker"

Create a GitHub issue.

## When a skill says "fetch the relevant ticket"

Run `gh issue view <number> --repo manghat/boundless --comments`.
