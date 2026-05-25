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

## Why

- PRs give a reviewable diff, even when no human reviews it — the artifact still exists for future debugging.
- `Closes #N` in the PR body keeps the issue → commit linkage discoverable from either direction.
- Direct pushes to `master` skip CI and lose the squash/merge boundary that makes reverts cheap.

## What this replaces

If you find yourself about to run `git push origin master` after a local merge, stop. Push the feature branch instead and open a PR. The only commits that go directly to `master` are trivial chores explicitly flagged as such by the user (e.g. fixing a typo in a README the user asked to be fixed in-place).

## Closing an issue without a PR

Only acceptable when no code changed — e.g. the issue was a duplicate, invalid, or resolved by an unrelated change. In that case, close with `gh issue close <N> --comment "..."` explaining why.
