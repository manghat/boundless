# Issue tracker: GitHub

Issues and specs for this repo live as GitHub issues in `manghat/boundless`. Use the `gh` CLI for all operations.

## Stack alignment

Before creating, refining, or picking up an implementation issue, read `docs/architecture/stack-freeze.md`. Issues must follow the frozen stack and must not introduce new stack decisions by implication.

If an issue needs anything that note lists as a stack decision (a new production dependency, provider, store, runtime or deployment target), record it as an explicit decision on the issue, and get the user's agreement before coding.

## Conventions

- **Create an issue**: `gh issue create --repo manghat/boundless --title "..." --body "..."`. Use a heredoc for multi-line bodies.
- **Read an issue**: `gh issue view <number> --repo manghat/boundless --comments`, filtering comments by `jq` and also fetching labels.
- **List issues**: `gh issue list --repo manghat/boundless --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'` with appropriate `--label` and `--state` filters.
- **Make an issue a sub-issue of a parent**: `gh issue create --repo manghat/boundless --parent <parent> ...`, or `gh issue edit <parent> --repo manghat/boundless --add-sub-issue <child>` afterwards.
- **Blocking**: GitHub's **native issue dependencies**, the canonical, UI-visible representation. Add an edge with `gh issue create --repo manghat/boundless --blocked-by <n>,<n> ...` or `gh issue edit <child> --repo manghat/boundless --add-blocked-by <blocker>`. A ticket is unblocked when every blocker is closed.
- **Count open blockers**: `gh api repos/manghat/boundless/issues/<n> --jq .issue_dependencies_summary.blocked_by` (open blockers only; 0 means startable). `gh issue view <n> --repo manghat/boundless --json blockedBy` also lists closed blockers, so filter it: `--jq '[.blockedBy.nodes[] | select(.state == "OPEN")] | length'`.
- **Comment on an issue**: `gh issue comment <number> --repo manghat/boundless --body "..."`
- **Apply / remove labels**: `gh issue edit <number> --repo manghat/boundless --add-label "..."` / `--remove-label "..."`
- **Close**: post the explanation with `gh issue comment <number> --repo manghat/boundless --body "..."`, then `gh issue close <number> --repo manghat/boundless`. On an already-closed issue, `gh issue close --comment` drops the comment and still exits 0.

Use `--repo manghat/boundless` explicitly unless the local git remote has already been configured to point at that repository.

## When a skill says "publish to the issue tracker"

Create a GitHub issue.

## When a skill says "fetch the relevant ticket"

Run `gh issue view <number> --repo manghat/boundless --comments`.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a single issue with **child** issues as tickets.

- **Map**: a single issue labelled `wayfinder:map`, holding the Destination / Notes / Decisions-so-far / Not-yet-specified / Out-of-scope body. `gh issue create --repo manghat/boundless --label wayfinder:map`.
- **Child ticket**: an issue linked to the map as a GitHub sub-issue (see **Make an issue a sub-issue of a parent**). Labels: `wayfinder:<type>` (`research`/`prototype`/`grilling`/`task`). Once claimed, the ticket is assigned to the driving dev.
- **Blocking**: see **Blocking** under Conventions.
- **Frontier query**: list the map's open sub-issues (`gh api repos/manghat/boundless/issues/<map>/sub_issues --jq '.[] | select(.state == "open") | {number, title, assignees: [.assignees[].login]}'`), drop any with an open blocker (see **Count open blockers**) or an assignee; first in map order wins.
- **Claim**: `gh issue edit <n> --repo manghat/boundless --add-assignee @me`, the session's first write.
- **Resolve**: `gh issue comment <n> --repo manghat/boundless --body "<answer>"`, then `gh issue close <n> --repo manghat/boundless`, then append a context pointer (gist + link) to the map's Decisions-so-far.
