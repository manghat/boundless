## Parent

#1

## Spec

`docs/superpowers/specs/2026-05-28-outcome-routed-page-structure.md`

## What to build

Create the first durable outcome-centered state behind the current resource-first flow. When a learner selects or refines a Primary Learning Outcome after importing a resource, Broadly should create a stable opened Learning Outcome identity and automatically attach the starting Learning Resource to it.

This slice should treat the existing resource-keyed learner intent as a bridge, not the final center of the model. The selected outcome should get a stable generated identity that survives wording changes, and a Resource Attachment should enforce at most one attachment per resource per opened outcome.

## Acceptance criteria

- [ ] Selecting or refining a Primary Learning Outcome from the current flow creates or resumes a stable opened Learning Outcome record scoped to the learner workspace.
- [ ] The starting Learning Resource is automatically attached to that opened outcome.
- [ ] Re-adding the same Learning Resource to the same opened outcome resumes the existing Resource Attachment instead of creating a duplicate.
- [ ] Resource Attachment state can represent readiness before analysis is complete or after analysis fails.
- [ ] Existing `learner_intent_projections` behavior continues to hydrate the current workbench during the bridge period.
- [ ] Tests cover stable identity across label refinement, automatic first-resource attachment, duplicate prevention, workspace isolation, and bridge hydration.

## Blocked by

None - can start immediately.
