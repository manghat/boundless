# Resource Fit & High-Fit Segments — Design

**Issue:** [#6](https://github.com/manghat/boundless/issues/6)
**Parent PRD:** [#1](https://github.com/manghat/boundless/issues/1)
**Date:** 2026-05-27

## Goal

After a learner selects a Primary Learning Outcome and completes Calibration, surface a candid recommendation about whether the Learning Resource is worth using for that outcome: a whole-resource verdict, per-segment fit, skip rationales, confidence signals, and a flat list of what the resource won't cover.

## Scope

In scope:
- A new `resourceFit` AI task and workflow handler
- `resource_fit_projection` table, store, API endpoints
- UI panel in `ResourceView` with explicit "See how this fits" trigger, async polling, and a calibration-drift banner
- Tests across high-fit / partial-fit / low-fit scenarios

Out of scope (own issues):
- Structured Gap Kinds and Exploration Pockets ([#8](https://github.com/manghat/boundless/issues/8))
- Learning Queue ([#7](https://github.com/manghat/boundless/issues/7))
- Server-side persistence of primary outcome selection and calibration (deferred; client-passed for #6, same as #5)

## Decisions

| Decision | Choice | Why |
| --- | --- | --- |
| Where do outcome + calibration live for fit computation? | Client passes both as inputs to the API. | Matches calibration's client-only precedent from #5; narrowest scope. |
| When does fit compute? | Explicit "See how this fits" button after calibration; async non-blocking polling. | Learner controls when AI runs; UI stays interactive. |
| Output shape | Whole verdict + per-segment fit + recommended segments ordering + flat `coverageGaps`. | Meets #6 acceptance criteria; gaps stay flat so #8 owns the structured Gap Kinds work. |
| Cache key | `(resourceId, outcomeId)`. Calibration snapshot stored in the row but does not invalidate. | On calibration change, UI shows a stale banner with a "Recompute" button instead of forcing a fresh run. |

## Architecture

```
[Page] --click "See how this fits"--> POST /api/resource-fit
                                         | upsert projection row (status='pending'),
                                         | enqueue outbox 'resource-fit-computation'
                                         v
                                    outbox-processor
                                         |
                                         v
                        resource-fit-computation handler
                          - loads resource projection (transcript + candidateSegments)
                          - loads pending fit projection (outcome + calibration)
                          - runs resourceFit AI task via executeTaskRun
                          - one tx: upsert projection + write ResourceFitComputed event
                                         |
                                         v
[Page] polls GET /api/resource-fit/[resourceId]?outcomeId=... -> projection
```

Mirrors the established `resource-import-follow-up` + `outcome-candidate-projection` pipeline.

## Domain & Schema

### New AI task: `packages/ai-tasks/src/tasks/resource-fit/`

Files: `index.ts`, `schema.ts`, `task.ts`, `fixtures.ts`, `zod-schema.ts`.

```ts
// schema.ts
export type FitVerdict = "high" | "partial" | "low";
export type SegmentFit = "high" | "skip";
// ConfidenceSignal reused from resource-understanding

export interface ResourceFitInput {
  resourceTitle: string;
  resourceScope: string;
  transcriptText: string;
  candidateSegments: CandidateSegment[];
  primaryOutcome: { label: string; bloomLevel: BloomLevel; rationale: string };
  calibration: {
    familiarity: FamiliarityAnswer;
    intendedUse: IntendedUseAnswer;
    preferredPath: PreferredPathAnswer;
    priorApplication: PriorApplicationAnswer;
  };
}

export interface WholeResourceFit {
  verdict: FitVerdict;
  rationale: string;
  confidence: ConfidenceSignal;
  salvageNote: string | null;        // present when verdict is "partial" or "low"
}

export interface SegmentFitResult {
  startSeconds: number;              // matches input candidateSegments[i].startSeconds
  endSeconds: number;
  summary: string;
  fit: SegmentFit;
  rationale: string;
  tieToOutcome: string;
  skipReason: string | null;         // present iff fit === "skip"
  confidence: ConfidenceSignal;
}

export interface CoverageGap {
  description: string;
  severity: "minor" | "moderate" | "significant";
}

export interface ResourceFitOutput {
  wholeResourceFit: WholeResourceFit;
  segments: SegmentFitResult[];      // length and ordering match input candidateSegments
  topRecommendedSegmentIndexes: number[]; // 0-3 indices into segments[], highest fit first
  coverageGaps: CoverageGap[];       // 0-5 entries; flat (no Gap Kind structure)
}
```

`parseResourceFit(raw)` validates: verdict in enum, segments length matches input (1:1 mapping enforced), `salvageNote` non-null when verdict !== "high", `skipReason` non-null iff `fit === "skip"`, `topRecommendedSegmentIndexes` references only `fit === "high"` segments, `coverageGaps.length <= 5`.

### Domain types: `packages/domain/src/types.ts`

Add `FitVerdict` and `SegmentFit` const enums + `isValidFitVerdict` / `isValidSegmentFit`. Downstream code (projection, API) imports from `@broadly/domain`, not `@broadly/ai-tasks`, to preserve the package boundary.

### Event

`ResourceFitComputed` name already exists in `events.ts`. The handler writes `{ resourceId, outcomeId, projectionVersion }` as the event payload — same shape as existing events that pair with projection writes.

## Persistence

### Table: `resource_fit_projection`

| Column | Type | Notes |
| --- | --- | --- |
| `workspace_id` | uuid | PK, FK to workspaces |
| `resource_id` | uuid | PK, FK to learning resource projection |
| `outcome_id` | text | PK, client-derived stable hash |
| `status` | text | `pending` \| `computed` \| `failed` |
| `projection_version` | bigint | monotonic per row |
| `outcome_label` | text | snapshot |
| `outcome_bloom_level` | text | snapshot |
| `outcome_rationale` | text | snapshot |
| `calibration_snapshot` | jsonb | the 4-field calibration used for this computation |
| `fit_output` | jsonb | `ResourceFitOutput`; null until status=`computed` |
| `failure_message` | text | null unless status=`failed` |
| `computed_at` | timestamptz | null until status=`computed` |
| `updated_at` | timestamptz | row touch |

Indexed on PK only. Migration added under `packages/db/src/schema.ts` plus a Drizzle migration file.

### `outcomeId` derivation

```
outcomeId = sha1(`${label}\n${bloomLevel}`).hex().slice(0, 16)
```

Computed client-side at button-click time and passed in the POST body. Server recomputes from `outcome.label + outcome.bloomLevel` and rejects mismatches. Stable across reloads as long as the label/bloomLevel don't change.

### `ResourceFitProjectionStore` — `packages/db/src/resource-fit-projection-store.ts`

Mirrors `OutcomeCandidateProjectionStore`:

- `loadByKey(workspaceId, resourceId, outcomeId): Promise<Row | null>`
- `initPending(workspaceId, resourceId, outcomeId, outcomeSnapshot, calibration): Promise<{ projectionVersion: number }>` — upserts row to status=`pending` with the new calibration snapshot, bumps `projection_version`. Always writes; the API decides whether to call this (cache-hit branch skips it).
- `markComputed(workspaceId, resourceId, outcomeId, fitOutput): Promise<{ projectionVersion: number }>` — in one tx: bumps version, sets status/output/computed_at, **and** inserts a `ResourceFitComputed` event row
- `markFailed(workspaceId, resourceId, outcomeId, message): Promise<void>` — preserves any prior `fit_output` if one exists; status becomes `failed`, `failure_message` set

## API

### `POST /api/resource-fit`

**Auth:** `AuthContext`-wrapped, workspace-scoped (same as other routes under `apps/web/app/api/`).

**Body:**
```ts
{
  resourceId: string,
  outcome: { label: string, bloomLevel: BloomLevel, rationale: string },
  calibration: CalibrationState // all four fields required, none null
}
```

**Logic:**
1. Validate body; reject if calibration incomplete or outcome fields empty
2. Derive `outcomeId` server-side
3. Load any existing projection for `(workspace, resource, outcome)`
4. If existing.status === `computed` AND existing.calibration_snapshot deep-equals body.calibration → return existing row (cache hit, no work)
5. Else upsert with status=`pending`, body.calibration as snapshot, bump version; enqueue outbox message `{ topic: "resource-fit-computation", payload: { resourceId, outcomeId } }`; return new pending state

**Response:** `{ ok: true, status, outcomeId, projectionVersion }` or `{ ok: false, kind, message }`.

### `GET /api/resource-fit/[resourceId]?outcomeId=…`

Returns the projection row in the shape the UI polls for. The UI compares `calibration_snapshot` against the current client calibration to decide whether to show the stale banner — server does not interpret staleness.

**Response:**
```ts
{ ok: true, status: "missing" }
| { ok: true, status: "pending"  | "computed" | "failed",
    projectionVersion: number,
    outcome: { label, bloomLevel, rationale },
    calibrationSnapshot: CalibrationState,
    fitOutput: ResourceFitOutput | null,
    failureMessage: string | null,
    computedAt: string | null,
    updatedAt: string }
| { ok: false, kind: string }
```

## Workflow Handler

`packages/workflows/src/handlers/resource-fit-computation.ts`:

```
1. Parse { resourceId, outcomeId } from outbox payload
2. Load resource projection (title, scope, transcript, candidateSegments)
   - Missing/empty transcript -> terminal_failure
3. Load fit projection row by (workspace, resource, outcomeId)
   - Missing -> terminal_failure (POST should have created it)
4. Build ResourceFitInput from both
5. Run resourceFitTask via executeTaskRun (Phoenix-shaped span)
6. On success -> store.markComputed(...) [writes projection + event in one tx]
7. On AI failure -> store.markFailed(message); previous fit_output preserved if any
```

Registered in `packages/workflows/src/dispatch.ts` under topic `resource-fit-computation`.

The handler depends on a `ResourceProjectionLoader` (already exists), the new `ResourceFitProjectionStore`, an `AiTaskRunStore`, and `now`.

## UI

### Trigger placement

In `apps/web/app/page.tsx`, the `ResourceView` already shows outcome candidates → primary outcome selection → calibration. After calibration `isCalibrationComplete(state)` returns true, render a new `<ResourceFitSection />`.

### States

```
ResourceFitSection states:
  idle           — primary outcome + calibration ready, no projection yet
                   shows: "See how this fits" button + 1-line explainer
  starting       — POST in flight
  pending        — projection exists, status='pending'
                   shows: skeleton + "Reading the resource for your outcome…"
                   non-blocking: rest of page stays interactive
  computed       — fit panel rendered
                   if calibration_snapshot !== currentCalibration:
                     stale banner above panel with Recompute button
  failed         — error card + Retry button
```

Polling: 2s interval, ~2min cap, abort on unmount — same shape as outcome-candidates polling at `apps/web/app/page.tsx`.

### `apps/web/components/resource-fit-panel.tsx`

Sections (top-to-bottom):

1. **Verdict header** — large badge (`high` → `progress` token, `partial` → `practice`, `low` → `muted`), rationale paragraph, confidence chip. `salvageNote` rendered as a callout when present.
2. **Recommended segments** — the `topRecommendedSegmentIndexes` segments. Each segment card: timestamp range, summary, `tieToOutcome` highlighted, confidence chip.
3. **Skip list** — collapsed `<Disclosure>`-style. Label: "X segments you can skip". Each row: timestamp + summary + `skipReason` + confidence.
4. **What'll be missing** — `coverageGaps` list. Severity rendered as a dot (minor → muted, moderate → practice, significant → primary). Heading framing: "After this resource, you'll still need to learn…"

### Stale banner

Rendered above the panel when current calibration differs from `calibrationSnapshot`. Copy: "Your calibration has changed since this was computed." Action: "Recompute fit" button — fires `POST /api/resource-fit` again with current calibration.

### Accessibility / DESIGN.md

Uses tokens already in `DESIGN.md`: `progress`, `practice`, `muted`, `primary`, `border`, `surface`. Severity dots and verdict badges include text labels (not color-only). Keyboard nav for the skip-list disclosure. Reduced-motion: skeleton uses opacity pulse only, no translate.

When the panel ships, update `DESIGN.md` and `.impeccable/design.json` with the new compound component (verdict badge, segment card, severity dot).

## Testing

All tests via `bun run test` (Vitest).

| Surface | Tests |
| --- | --- |
| `parseResourceFit` | Rejects bad verdict, segment length mismatch, missing `salvageNote` when not `high`, missing `skipReason` on `fit='skip'`, out-of-range `topRecommendedSegmentIndexes`, gaps > 5 |
| `resource-fit` task fixtures | 3 fixtures: high-fit, partial-fit, low-fit; each round-trips through `parseResourceFit` |
| `ResourceFitProjectionStore` | initPending creates row; markComputed bumps version + writes event in one tx; markFailed preserves prior `fit_output`; cache-hit path returns same version |
| Workflow handler | Missing resource → terminal_failure; missing fit row → terminal_failure; AI failure → markFailed; success → markComputed; payload assembly uses correct projection fields |
| `POST /api/resource-fit` | Auth boundary; idempotent on identical calibration; enqueues outbox on calibration change; rejects incomplete calibration |
| `GET /api/resource-fit/[resourceId]` | Returns missing/pending/computed/failed shapes correctly; workspace isolation |
| `ResourceFitPanel` | Renders high/partial/low correctly; stale banner appears when calibrations differ; skip list collapse/expand; severity dots render |
| End-to-end fixture | High/partial/low scenarios drive the full client flow using AI task fixtures (no real AI calls) |

## Risks & Open Questions

- **AI task latency** — fit computation runs over a long transcript. The async non-blocking UI design absorbs this, but if the p95 trips the 2-minute polling cap we'll want to raise the cap or surface a longer "still working" copy. Defer measurement to post-merge.
- **Segment count drift** — if `resource-understanding` returns many segments, the AI task input grows. Mitigation: pass full transcript + segments but cap segments to top ~12 by `confidenceSignal` before sending if it becomes a problem. Defer until observed.
- **Stable `outcomeId` across refinement** — when the learner later refines an outcome (issue #18 territory), the `outcomeId` will change and re-trigger computation. That's correct behavior, not a bug.
