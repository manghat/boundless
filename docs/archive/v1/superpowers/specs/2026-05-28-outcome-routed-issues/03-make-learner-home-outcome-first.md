## Parent

#1

## Spec

`docs/superpowers/specs/2026-05-28-outcome-routed-page-structure.md`

## What to build

Evolve `/` into the Learner Home bridge. Active Learning Outcomes should become the primary return surface, while recent Learning Resources remain visible as secondary context. The page should still support importing a YouTube resource, but the learner should be guided toward attaching it to an existing outcome or starting a new outcome through the current candidate flow.

## Acceptance criteria

- [ ] Learner Home lists active opened Learning Outcomes before recent Learning Resources.
- [ ] Each opened Learning Outcome links to `/outcomes/[outcomeId]` and shows a compact status summary such as attached resource count, readiness, and latest next action when available.
- [ ] Recent Learning Resources remain visible but do not dominate the return experience.
- [ ] Importing from Learner Home can continue the current "start from a resource" flow when the learner is creating a new outcome.
- [ ] When active outcomes exist, the import experience offers an attach-to-existing-outcome path without blocking the new-outcome path.
- [ ] Tests cover empty state, active-outcome state, recent-resource state, and import entry behavior.

## Blocked by

- #57
