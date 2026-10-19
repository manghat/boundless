## Parent

#1

## Spec

`docs/superpowers/specs/2026-05-28-outcome-routed-page-structure.md`

## What to build

Replace the transcript-first resource surface with an embedded YouTube player and a Recommended Segment list inside `/outcomes/[outcomeId]/resources/[resourceId]`. The current Resource Fit segment output can be treated as Recommended Segments during this bridge slice.

The learner should see what to watch, why it matters for the selected Learning Outcome, what caveats apply, and which segments are safe to skip. The transcript should remain Resource Evidence rather than the default learner-facing surface.

## Acceptance criteria

- [ ] YouTube resources render an embedded playable video on the resource-focused route without adding a new production dependency.
- [ ] Recommended Segments are listed by learning priority unless chronology is necessary for comprehension.
- [ ] Each Recommended Segment shows timestamp, fit tier, Segment Guidance, confidence, and a jump-to-segment action.
- [ ] Partial-Fit Segments show caveats about what to take away or ignore.
- [ ] Skipped Segments are collapsed by default with concise rationale available.
- [ ] Clicking a Recommended Segment seeks the embedded player to the segment start while leaving normal player controls available.
- [ ] Transcript preview is removed as the default learner-facing resource view.
- [ ] Tests cover rendering, segment ordering, jump target behavior, partial/skip display, and non-YouTube/readiness fallback states.

## Blocked by

- #57
