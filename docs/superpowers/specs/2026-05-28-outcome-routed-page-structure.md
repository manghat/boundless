# Outcome-Routed Page Structure

**Parent PRD:** [#1](https://github.com/manghat/boundless/issues/1)
**Date:** 2026-05-28

## Goal

Move Broadly from a single resource-first workbench into an outcome-centered page structure where the authenticated return point centers active Learning Outcomes, each opened outcome has a stable route, and attached resources open as focused resource views inside that outcome context.

The learner-facing object is still the Learning Outcome. "Outcome Workspace" is structural language for the working context around that outcome: queue, map, gaps, evidence, resource attachments, fit, coverage, and analysis snapshots.

## Current State

The right starting point is the current monolithic First Learning Loop in `apps/web/app/page.tsx`, not PR #49 by itself.

Already present:

- `/` imports YouTube resources and lists recent resources.
- `ResourceView` runs outcome candidates, primary/secondary selection, calibration, fit, learning queue, gaps, evidence design, and evidence assessment in one screen.
- `learner_intent_projections` persists selected outcome, secondary outcomes, and calibration per `(workspace, resource, learner)`.
- `resource_fit_projections` persists fit per `(workspace, resource, outcomeId)`, where `outcomeId` is currently derived from mutable outcome wording.
- `ResourceFitPanel` already has high/partial/skip segment tiers, watch notes, collapsed skip rationale, and gaps.
- `LearningQueuePanel`, `LearningGapsPanel`, `EvidenceDesignPanel`, and `EvidenceAssessmentPanel` exist, but are currently client-derived from a resource fit snapshot rather than outcome-routed projections.

Current gaps:

- No durable stable Learning Outcome identity separate from resource-keyed learner intent.
- No Resource Attachment projection tying one resource to one opened outcome.
- No `/outcomes/[outcomeId]` or `/outcomes/[outcomeId]/resources/[resourceId]` routes.
- No embedded YouTube player in the resource-focused view.
- No Playback Activity or attachment-relative Resource Coverage.
- The transcript preview is visible learner-facing UI even though transcript should mostly be Resource Evidence.

## Target Routes

```text
/
  Learner Home bridge
  - active Learning Outcomes first
  - recent Learning Resources second
  - import affordance remains available

/outcomes/[outcomeId]
  opened Learning Outcome
  - primary surface: Learning Queue
  - orientation: Learning Map / fit / gap summary
  - support: attached resources list and readiness

/outcomes/[outcomeId]/resources/[resourceId]
  resource-focused view inside the opened outcome
  - persistent outcome context
  - embedded YouTube player
  - Recommended Segment list
  - fit, caveats, gaps, readiness, and coverage for this Resource Attachment
```

Routes and visible labels should use outcome language. Avoid exposing "workspace" as a separate object the learner has to manage.

## Domain Model Direction

Create stable identity for opened outcomes:

- A selected Primary Learning Outcome creates a stable opened outcome record.
- The stable `outcomeId` must not be derived from mutable label text.
- Outcome Refinement preserves the opened outcome identity and creates stale Analysis Snapshots rather than forcing recomputation.

Model resources as attachments:

- A Resource Attachment links one Learning Resource to one opened outcome.
- A Learning Resource can be attached to many outcomes, but at most once per outcome.
- Adding a resource inside an opened outcome creates the attachment immediately, even while Resource Readiness is pending or failed.
- Removing a resource from an opened outcome detaches the attachment; it does not delete the underlying Learning Resource.

Treat existing projections as bridges:

- `learner_intent_projections` is a temporary bridge from resource-first selection to outcome-centered state.
- `resource_fit_projections` should move from hash-derived `outcomeId` toward stable outcome identity.
- Current resource-fit `segments[]` can be treated as Recommended Segments until source-level Resource Segments and outcome-relative Recommended Segments are split.

## Resource View Behavior

The resource-focused page should not default to a transcript surface. Transcript remains Resource Evidence for analysis.

Default learner surface:

- Embedded YouTube player.
- Recommended Segments ordered by learning priority unless chronology is necessary.
- Each Recommended Segment shows timestamp, fit tier, Segment Guidance, confidence, coverage state, and a jump action.
- Partial-Fit Segments show caveats and what to take away or ignore.
- Skipped Segments remain collapsed with concise reasons.
- Demonstration Segments are source-level, but their usefulness is outcome-relative through Recommended Segments.

Playback should guide but not constrain:

- Jumping to a Recommended Segment seeks the player to the segment start.
- The learner can use normal YouTube controls, rewind, continue past a range, or inspect surrounding context.
- Recommended Segment boundaries are tolerant guidance, not exact gates.

## Coverage And Snapshots

Separate raw interaction from learning interpretation:

- Playback Activity is raw interaction with the playable resource.
- Resource Coverage is attachment-relative interpretation of that activity for a selected outcome.
- Watching or covering segments never proves Learner Progress.
- Meaningful Resource Coverage changes can trigger stable Queue Updates, but the queue should not reshuffle every second while video plays.

Preserve generated context:

- Resource Fit, Outcome Coverage, and Learning Queue guidance are Analysis Snapshots.
- Outcome Refinement, calibration changes, or changed resource evidence can make snapshots stale.
- Snapshot Refresh is learner-requested by default, especially for resource-specific guidance.
- Broader outcome refresh should be explicit because it can recompute multiple resources.

## Implementation Slices

1. **Persist opened outcomes and resource attachments from first selection**
   - Add stable opened-outcome identity and Resource Attachment persistence.
   - Selecting/refining the Primary Learning Outcome after a home import creates the opened outcome and automatically attaches the starting resource.
   - Keep `learner_intent_projections` as a bridge during migration.

2. **Route the existing workbench under opened outcome URLs**
   - Add `/outcomes/[outcomeId]` and `/outcomes/[outcomeId]/resources/[resourceId]`.
   - Reuse the existing workbench panels inside the route-addressable resource view.
   - Preserve `/` as the import-first bridge while linking to opened outcomes.

3. **Make Learner Home outcome-first**
   - Show active Learning Outcomes as the primary return surface.
   - Keep recent Learning Resources secondary.
   - Let imports attach to an existing outcome or start a new outcome through the current candidate flow.

4. **Replace transcript-first resource UI with embedded YouTube and Recommended Segments**
   - Add an embedded player without a new production dependency.
   - Use existing fit segments as Recommended Segments.
   - Add jump-to-segment actions and remove transcript preview as the default learner surface.

5. **Track Playback Activity and attachment-relative Resource Coverage**
   - Record watched ranges from the embedded player.
   - Interpret coverage against Recommended Segments with tolerant overlap.
   - Use coverage changes to update local/resource queue state without claiming Learner Progress.

6. **Expose stale Analysis Snapshots and local Snapshot Refresh**
   - Mark fit/queue/gap context stale when current outcome or calibration differs from the snapshot basis.
   - Offer local refresh on resource-specific snapshots.
   - Keep broad outcome refresh explicit and separate.

## Published Issues

- [#56](https://github.com/manghat/boundless/issues/56) — Persist opened outcomes and resource attachments
- [#57](https://github.com/manghat/boundless/issues/57) — Route the workbench under opened outcome URLs
- [#58](https://github.com/manghat/boundless/issues/58) — Make Learner Home outcome-first
- [#59](https://github.com/manghat/boundless/issues/59) — Embed YouTube with Recommended Segments
- [#60](https://github.com/manghat/boundless/issues/60) — Expose stale Analysis Snapshots and local refresh
- [#61](https://github.com/manghat/boundless/issues/61) — Track Playback Activity and Resource Coverage

## Out Of Scope

- New resource importers beyond YouTube.
- Full cross-resource Outcome Coverage aggregation before resource attachments exist.
- Direct graph editing or final Learning Map design from issue #9.
- New production dependencies.
- A vector store, graph database, search store, or separate broker.
- Automatic recomputation of every stale resource after outcome refinement.
