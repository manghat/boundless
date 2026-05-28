## Parent

#1

## Spec

`docs/superpowers/specs/2026-05-28-outcome-routed-page-structure.md`

## What to build

Expose Analysis Snapshot staleness and learner-requested Snapshot Refresh for resource-specific guidance. Fit, gap, and queue guidance should remain visible when generated from earlier outcome or calibration context, but the UI should clearly mark the stale basis and offer local refresh without automatically recomputing every attached resource.

## Acceptance criteria

- [ ] Resource Fit, gap, and queue guidance expose the outcome/calibration basis used when the Analysis Snapshot was generated.
- [ ] If the current outcome or calibration differs from the snapshot basis, the resource view marks the snapshot as based on earlier context.
- [ ] Local Snapshot Refresh recomputes only the current resource-specific snapshot by default.
- [ ] Broader outcome refresh is not triggered implicitly by outcome refinement or calibration changes.
- [ ] Already engaged-with resources preserve prior guidance unless the learner chooses to refresh.
- [ ] Tests cover stale detection, local refresh, no automatic broad recompute, preserved prior output on failure, and learner-facing copy.

## Blocked by

- #56
