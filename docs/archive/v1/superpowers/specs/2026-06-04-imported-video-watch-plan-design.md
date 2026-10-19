# Imported Video Watch Plan Design

Date: 2026-06-04

## Status

Approved direction: **Watch Plan First**.

The imported video page should stop feeling like a long analysis report. Once a learner opens a resource, the page should help them answer the immediate question: **what should I watch, skip, and do next for my current learning objective?**

## Route Context

The route structure has changed:

- `/resources/[resourceId]` is the standalone resource import/opening flow.
- `/outcomes/[outcomeId]/resources/[resourceId]` is the outcome-attached resource workbench once the resource is connected to an opened outcome.

The layout design applies to both contexts, but the visible state depends on whether an outcome and calibration already exist.

## Design Goals

- Put the video, selected objective, fit verdict, recommended segments, and single next action in the first viewport.
- Hide setup details after they are complete.
- Keep analysis available without making it the main reading path.
- Preserve the current learning flow: outcome selection, calibration, resource fit, evidence design, gaps, and assessment.
- Make the page transition from setup mode to watch mode when fit guidance is available.

## State 1: First Opened

When the learner first opens `/resources/[resourceId]` and no objective is selected:

- The video remains visible immediately.
- The right rail focuses on choosing the objective and completing quick settings.
- Only the strongest outcome candidates are shown upfront.
- Full candidate groups move behind a "compare all outcomes" disclosure.
- Calibration appears as compact controls beside the player rather than as a full-width section.
- Import metadata, transcript status, provenance, and freshness are compact and secondary.

Primary action: **Use this objective**.

Hidden by default:

- Full outcome candidate list.
- Raw import provenance.
- Detailed transcript/import freshness information.
- Any downstream fit, gaps, or evidence panels that are not actionable yet.

## State 2: Objective Settings Done

Once the objective and calibration are complete and fit has been computed, the page becomes a watch plan.

First viewport priorities:

- Video player.
- Selected objective summary.
- Whole-resource fit verdict.
- Short rationale for why the resource is or is not worth watching.
- Top recommended segments.
- Main action: **Start watching at the first recommended segment**.

Secondary actions:

- Add or view evidence task.
- Review gaps.
- Refresh stale fit analysis.

Hidden by default:

- Objective editing controls.
- Calibration answers.
- Detailed snapshot basis.
- Skipped segments.
- Full coverage gap analysis.
- Evidence design details.
- Evidence assessment form.

These should be available through drawers, tabs, or compact expandable sections.

## State 3: Watching

When the learner starts a recommended segment:

- The player remains the dominant surface.
- A side rail shows "what to listen for now" for the active segment.
- Segment navigation highlights current, next, partial, and skipped portions.
- Transcript context may appear beside the player when available.
- Evidence capture becomes the main follow-up action.

Primary action: **Capture evidence note**.

Secondary actions:

- Jump to next recommended segment.
- Open full transcript.
- Review caveats or gaps.

## Information Architecture

The page should use a progressive disclosure model:

1. **Current action:** watch, choose objective, or capture evidence.
2. **Current rationale:** why this action matters for the selected outcome.
3. **Relevant supporting detail:** recommended segment, caveat, or evidence prompt.
4. **Expandable analysis:** settings, provenance, full gaps, skipped segments, and assessment.

The existing linear `01 Shape the outcome / 02 Make it personal / 03 Check the fit` layout remains useful only before setup is complete. After fit exists, those steps should compress into an editable summary.

## Component Implications

Likely component changes:

- Introduce a watch-plan shell inside `ResourceWorkbench` or split it into smaller state-specific components.
- Add a compact objective/settings summary component for completed setup.
- Refactor `ResourceFitPanel` so recommended segments can be rendered near the player without requiring the whole analysis section.
- Move skipped segments, coverage gaps, stale snapshot basis, evidence design, learning gaps, and evidence assessment into collapsible secondary regions.
- Keep `EmbeddedYouTubePlayer` as the central player and preserve segment seeking.

No new production dependency is required for this design.

## Testing Notes

Use Bun and Vitest.

Focused tests should cover:

- First-opened state shows objective/settings as primary setup.
- Computed-fit state shows the watch plan and first recommended segment action.
- Clicking the primary segment action seeks the embedded player.
- Completed setup collapses into a summary instead of rendering the full setup flow upfront.
- Secondary analysis sections remain accessible.
- Route behavior remains compatible with `/resources/[resourceId]` and `/outcomes/[outcomeId]/resources/[resourceId]`.

## Open Implementation Choice

The implementation can either:

- Keep the current `ResourceWorkbench` state machine and change its rendering branches, or
- Extract state-specific layout components for first-opened, fit-ready, and watching states.

Recommendation: extract small state-specific layout components once implementation begins. The current component already owns polling, hydration, fit state, and persistence; separating the render surfaces will make the watch-plan UX easier to test without disturbing workflow logic.
