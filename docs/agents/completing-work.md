# Completing work: PR-based merge is the default

All issue work — agent or human — lands on `master` through a **pull request**. Never push commits directly to `master`, and never `git merge` into local `master` and push the result.

## Required flow

1. **Branch or worktree** off `master`. Branch name: `feat/issue-<N>-<slug>` or `fix/issue-<N>-<slug>`.
2. **Commit** the work on that branch. Tests must pass locally before opening the PR.
3. **Push the branch** (`git push -u origin <branch>`).
4. **Open a PR** with `gh pr create`. The PR body must include `Closes #<N>` so the issue auto-closes on merge. Reference any related issues with `Refs #<M>`.
5. **Merge the PR** once checks pass — `gh pr merge --squash --delete-branch` (or `--merge` for multi-commit slices where history matters).
6. **GitHub auto-closes** the linked issue on merge. Do not close the issue manually beforehand.
7. **Clean up** any worktree with `git worktree remove` after the branch is deleted.

## Implementing a spec

When `/implement-spec` builds a spec and its tickets (sub-issues of the spec, published by `/to-tickets`), the flow above applies to the spec as a whole, not to each ticket:

1. **One integration branch** off `master` for the spec: `feat/spec-<N>-<slug>`, where `<N>` is the spec issue.
2. **One draft PR** from the integration branch to `master`, opened after the first ticket merges into it (a branch with no commits ahead of `master` can't open one). Its body has a `Closes #<N>` line for the spec **and for every ticket**, so they all close on merge.
3. **Ticket branches** (one per ticket, usually in a worktree) branch off the integration branch and merge back into it when their tests pass. They get **no PRs of their own**, and they never target `master`.
4. When every ticket has merged, run the checks (`bun run typecheck`, `bun run test`) and `/code-review` on the integration branch, then mark the PR ready. Merge it as in step 5 above once the user has seen it (`--merge` keeps the per-ticket history).
5. Remove the ticket worktrees and branches.

Standalone issues that aren't part of a spec keep the per-issue flow above.

## Why

- PRs give a reviewable diff, even when no human reviews it — the artifact still exists for future debugging.
- `Closes #N` in the PR body keeps the issue → commit linkage discoverable from either direction.
- Direct pushes to `master` skip CI and lose the squash/merge boundary that makes reverts cheap.

## What this replaces

If you find yourself about to run `git push origin master` after a local merge, stop. Push the feature branch instead and open a PR. The only commits that go directly to `master` are trivial chores explicitly flagged as such by the user (e.g. fixing a typo in a README the user asked to be fixed in-place).

## Closing an issue without a PR

Only acceptable when no code changed — e.g. the issue was a duplicate, invalid, or resolved by an unrelated change. In that case, post the explanation with `gh issue comment <N> --body "..."`, then `gh issue close <N>`.
