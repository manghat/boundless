## Parent

#1

## Spec

`docs/superpowers/specs/2026-05-28-outcome-routed-page-structure.md`

## What to build

Track Playback Activity from the embedded YouTube player and interpret it as attachment-relative Resource Coverage for Recommended Segments. Coverage should be tolerant of slightly shifted segment boundaries and should never be presented as Learner Progress or Learning Evidence.

## Acceptance criteria

- [ ] Playback Activity records watched time ranges for in-app YouTube playback without tracking external YouTube activity.
- [ ] Resource Coverage is scoped to the learner, opened outcome, Resource Attachment, and Recommended Segment.
- [ ] Coverage uses substantial overlap rather than exact timestamp matching so slightly shifted recommendations can carry prior activity forward.
- [ ] Coverage updates are flushed at meaningful boundaries such as pause, segment coverage, video end, page hide, or a throttled interval.
- [ ] Meaningful Resource Coverage changes can update local queue item state without constantly reshuffling the Learning Queue during playback.
- [ ] UI copy distinguishes Resource Coverage from Learner Progress and Learning Evidence.
- [ ] Tests cover watched-range merging, overlap tolerance, attachment-relative interpretation, queue update boundaries, and privacy-safe behavior.

## Blocked by

- #59
