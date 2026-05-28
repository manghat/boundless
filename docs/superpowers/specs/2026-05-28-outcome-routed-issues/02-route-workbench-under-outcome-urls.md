## Parent

#1

## Spec

`docs/superpowers/specs/2026-05-28-outcome-routed-page-structure.md`

## What to build

Move the current resource workbench behind route-addressable opened outcome URLs while preserving the existing import-first bridge on `/`. After a learner selects a Primary Learning Outcome, the app should create or resume the opened outcome and navigate to the resource-focused route for the starting Resource Attachment.

The resource-focused route should reuse the current outcome selection, calibration, Resource Fit, Learning Queue, Learning Gaps, Evidence Design, and Evidence Assessment panels rather than rebuilding them from scratch.

## Acceptance criteria

- [ ] `/outcomes/[outcomeId]` opens the learner's outcome-centered work area with stable outcome identity.
- [ ] `/outcomes/[outcomeId]/resources/[resourceId]` opens the existing resource workbench in the context of that opened outcome and Resource Attachment.
- [ ] The current `/` import flow remains available and navigates to the resource route after Primary Learning Outcome selection.
- [ ] Route reads are workspace-scoped and reject access to outcomes or attachments outside the current AuthContext.
- [ ] Refreshing either outcome route restores the selected outcome, calibration, fit state, and available queue/gap/evidence panels from persisted projections where available.
- [ ] Tests cover route hydration, invalid outcome/resource combinations, home-to-route navigation, and no regression in the current import flow.

## Blocked by

- #56
