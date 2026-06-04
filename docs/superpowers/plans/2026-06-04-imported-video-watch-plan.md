# Imported Video Watch Plan Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the imported video workbench from a long linear analysis page into a Watch Plan First experience across first-opened, fit-ready, and watching states.

**Architecture:** Keep the existing `ResourceWorkbench` data/polling state machine, but extract the visible layout into small components. The first pass preserves existing behavior while changing information priority: player plus setup rail before fit, player plus watch plan after fit, and collapsible secondary analysis below.

**Tech Stack:** Next.js App Router, React client components, Tailwind CSS 4, shadcn-style local UI components, lucide icons, Bun, Vitest.

---

## File Map

- Modify `apps/web/components/resource-workbench.tsx`: keep orchestration, pass state into new layout components, and remove the old full-width step stack as the default presentation.
- Create `apps/web/components/resource-watch-plan-layout.tsx`: render the first-opened setup layout and computed-fit watch plan layout.
- Create `apps/web/components/resource-analysis-drawers.tsx`: reusable collapsible region for secondary analysis sections.
- Modify `apps/web/components/resource-fit-panel.tsx`: export timestamp formatting and make recommended segment rendering reusable if needed.
- Add tests in `apps/web/__tests__/resource-watch-plan-layout.test.tsx`: static-render coverage for first-opened, fit-ready, and collapsed-secondary states.
- Update existing tests only if they assert old layout copy or ordering.

## Task 1: Add Layout-Level Tests

**Files:**
- Create: `apps/web/__tests__/resource-watch-plan-layout.test.tsx`
- Create later: `apps/web/components/resource-watch-plan-layout.tsx`

- [ ] **Step 1: Write failing static-render tests**

Create `apps/web/__tests__/resource-watch-plan-layout.test.tsx`:

```tsx
import { describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  FirstOpenedResourceLayout,
  FitReadyResourceLayout,
} from "@/components/resource-watch-plan-layout";

const resourceSummary = {
  title: "Hermes JUST Dropped their Official Desktop App",
  channelName: "Jay E | RoboNuggets",
  durationLabel: "8m 29s",
  publishedLabel: "",
  transcriptAvailable: true,
  fetchedAtLabel: "19:26:27",
  metadataSourceLabel: "oEmbed",
  stale: false,
  resumed: true,
};

const player = createElement("div", { "data-testid": "fake-player" }, "Video player");

describe("resource watch plan layouts", () => {
  it("puts the video beside objective setup before an outcome is selected", () => {
    const html = renderToStaticMarkup(
      createElement(FirstOpenedResourceLayout, {
        resource: resourceSummary,
        player,
        candidatesStatus: createElement("div", null, "Generated"),
        outcomeSelection: createElement("div", null, "Outcome Candidates"),
        calibration: null,
        onBack: vi.fn(),
      }),
    );

    expect(html).toContain("Video player");
    expect(html).toContain("Choose the objective for this resource");
    expect(html).toContain("Outcome Candidates");
    expect(html).toContain("Resource details");
  });

  it("turns computed fit into a watch plan with the first segment as primary action", () => {
    const html = renderToStaticMarkup(
      createElement(FitReadyResourceLayout, {
        resource: resourceSummary,
        player,
        outcomeLabel: "Download and install the Hermes desktop application",
        fitVerdictLabel: "High fit",
        fitRationale:
          "This resource is useful because it demonstrates the install path and setup flow.",
        firstSegmentStartLabel: "0:42",
        onStartFirstSegment: vi.fn(),
        segmentList: createElement("div", null, "Recommended segments"),
        secondaryAnalysis: createElement("div", null, "Learning Gaps"),
        snapshotNotice: createElement("div", null, "Analysis snapshot basis"),
        refreshFailure: null,
      }),
    );

    expect(html).toContain("Start watching at 0:42");
    expect(html).toContain("Download and install the Hermes desktop application");
    expect(html).toContain("Recommended segments");
    expect(html).toContain("Review details");
  });
});
```

- [ ] **Step 2: Run the failing test**

Run:

```bash
bun run test __tests__/resource-watch-plan-layout.test.tsx
```

Expected: FAIL because `@/components/resource-watch-plan-layout` does not exist.

## Task 2: Create Watch Plan Layout Components

**Files:**
- Create: `apps/web/components/resource-watch-plan-layout.tsx`

- [ ] **Step 1: Implement the layout component skeleton**

Create `apps/web/components/resource-watch-plan-layout.tsx`:

```tsx
"use client";

import { ArrowLeft, CheckCircle2, ClipboardList, Compass, Play } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export type ResourceSummary = {
  title: string;
  channelName: string;
  durationLabel: string;
  publishedLabel: string;
  transcriptAvailable: boolean;
  fetchedAtLabel: string;
  metadataSourceLabel: string;
  stale: boolean;
  resumed: boolean;
};

function ResourceHeader({
  resource,
  onBack,
}: {
  resource: ResourceSummary;
  onBack?: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      {onBack ? (
        <button
          onClick={onBack}
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-2 rounded-md px-1 text-sm transition-colors"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Import another
        </button>
      ) : (
        <span />
      )}
      <div className="flex items-center gap-2">
        {resource.stale && (
          <Badge variant="outline" className="text-xs">
            Stale
          </Badge>
        )}
        {resource.resumed ? (
          <Badge variant="secondary" data-testid="resumed-badge">
            Already imported · resumed
          </Badge>
        ) : (
          <Badge variant="secondary">Imported</Badge>
        )}
      </div>
    </div>
  );
}

function ResourceTitle({ resource }: { resource: ResourceSummary }) {
  return (
    <div className="space-y-3">
      <div className="desk-kicker flex items-center gap-2">
        <ClipboardList className="size-4" aria-hidden="true" />
        Imported learning resource
      </div>
      <div className="space-y-2">
        <h1 className="max-w-3xl text-2xl font-semibold leading-tight">
          {resource.title}
        </h1>
        <p className="text-muted-foreground text-sm">
          {resource.channelName}
          {resource.durationLabel && ` · ${resource.durationLabel}`}
          {resource.publishedLabel && ` · ${resource.publishedLabel}`}
        </p>
      </div>
    </div>
  );
}

function ResourceDetails({ resource }: { resource: ResourceSummary }) {
  return (
    <details className="desk-panel-muted p-3 text-xs text-muted-foreground">
      <summary className="cursor-pointer font-medium text-foreground">
        Resource details
      </summary>
      <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
        <span>
          Transcript:{" "}
          <span className={resource.transcriptAvailable ? "text-foreground" : "text-destructive"}>
            {resource.transcriptAvailable ? "Cached as evidence" : "Not available"}
          </span>
        </span>
        <span>Fetched {resource.fetchedAtLabel}</span>
        <span>via {resource.metadataSourceLabel}</span>
      </div>
    </details>
  );
}

export function FirstOpenedResourceLayout({
  resource,
  player,
  candidatesStatus,
  outcomeSelection,
  calibration,
  onBack,
}: {
  resource: ResourceSummary;
  player: React.ReactNode;
  candidatesStatus: React.ReactNode;
  outcomeSelection: React.ReactNode;
  calibration: React.ReactNode;
  onBack?: () => void;
}) {
  return (
    <main className="desk-shell">
      <div className="desk-page space-y-6">
        <ResourceHeader resource={resource} onBack={onBack} />
        <section className="desk-panel overflow-hidden">
          <div className="border-b border-border/70 bg-muted/35 p-5 sm:p-6">
            <ResourceTitle resource={resource} />
          </div>
          <div className="grid gap-6 p-5 lg:grid-cols-[minmax(0,1.25fr)_minmax(340px,0.75fr)] sm:p-6">
            <div className="space-y-4">
              {player}
              <ResourceDetails resource={resource} />
            </div>
            <aside className="space-y-4">
              <div className="desk-panel-muted space-y-2 p-4">
                <div className="desk-kicker flex items-center gap-2">
                  <Compass className="size-4" aria-hidden="true" />
                  Setup
                </div>
                <h2 className="text-lg font-semibold">
                  Choose the objective for this resource
                </h2>
                <p className="text-muted-foreground text-sm leading-6">
                  Pick what this video should help you do. The detailed analysis stays quiet until the objective is set.
                </p>
              </div>
              {candidatesStatus}
              {outcomeSelection}
              {calibration}
            </aside>
          </div>
        </section>
      </div>
    </main>
  );
}

export function FitReadyResourceLayout({
  resource,
  player,
  outcomeLabel,
  fitVerdictLabel,
  fitRationale,
  firstSegmentStartLabel,
  onStartFirstSegment,
  segmentList,
  secondaryAnalysis,
  snapshotNotice,
  refreshFailure,
}: {
  resource: ResourceSummary;
  player: React.ReactNode;
  outcomeLabel: string;
  fitVerdictLabel: string;
  fitRationale: string;
  firstSegmentStartLabel: string | null;
  onStartFirstSegment?: () => void;
  segmentList: React.ReactNode;
  secondaryAnalysis: React.ReactNode;
  snapshotNotice: React.ReactNode;
  refreshFailure: React.ReactNode;
}) {
  return (
    <main className="desk-shell">
      <div className="desk-page space-y-6">
        <ResourceHeader resource={resource} />
        <section className="desk-panel overflow-hidden">
          <div className="border-b border-border/70 bg-muted/35 p-5 sm:p-6">
            <ResourceTitle resource={resource} />
          </div>
          <div className="space-y-5 p-5 sm:p-6">
            <div className="grid gap-3 md:grid-cols-3">
              <div className="desk-panel-muted p-3">
                <p className="desk-kicker">Outcome</p>
                <p className="mt-1 text-sm font-semibold leading-5">{outcomeLabel}</p>
              </div>
              <div className="desk-panel-muted p-3">
                <p className="desk-kicker">Watch value</p>
                <p className="mt-1 text-sm font-semibold leading-5">{fitVerdictLabel}</p>
              </div>
              <div className="desk-panel-muted p-3">
                <p className="desk-kicker">Next action</p>
                <p className="mt-1 text-sm font-semibold leading-5">
                  {firstSegmentStartLabel
                    ? `Start at ${firstSegmentStartLabel}`
                    : "Review recommended segments"}
                </p>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(340px,0.75fr)]">
              <div className="space-y-4">
                {player}
                {segmentList}
              </div>
              <aside className="space-y-4">
                <div className="desk-panel-muted space-y-3 p-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="text-primary size-4" aria-hidden="true" />
                    <h2 className="text-lg font-semibold">Why this is worth your time</h2>
                  </div>
                  <p className="text-sm leading-6 text-foreground/90">{fitRationale}</p>
                  {firstSegmentStartLabel && onStartFirstSegment && (
                    <Button className="h-10 gap-2" onClick={onStartFirstSegment}>
                      <Play className="size-4" aria-hidden="true" />
                      Start watching at {firstSegmentStartLabel}
                    </Button>
                  )}
                </div>
                {snapshotNotice}
                {refreshFailure}
                <details className="desk-panel-muted p-4">
                  <summary className="cursor-pointer text-sm font-semibold">
                    Review details
                  </summary>
                  <div className="mt-4 space-y-5">{secondaryAnalysis}</div>
                </details>
              </aside>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
```

- [ ] **Step 2: Run the layout tests**

Run:

```bash
bun run test __tests__/resource-watch-plan-layout.test.tsx
```

Expected: PASS.

## Task 3: Wire `ResourceWorkbench` Into the Layouts

**Files:**
- Modify: `apps/web/components/resource-workbench.tsx`
- Modify: `apps/web/components/resource-fit-panel.tsx`

- [ ] **Step 1: Export timestamp and verdict helpers**

In `apps/web/components/resource-fit-panel.tsx`, export `formatTimestamp` and `VERDICT_LABEL`:

```tsx
export function formatTimestamp(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export const VERDICT_LABEL: Record<ResourceFitOutput["wholeResourceFit"]["verdict"], string> = {
  high: "High fit",
  partial: "Partial fit",
  low: "Low fit",
};
```

- [ ] **Step 2: Import the new layouts in `ResourceWorkbench`**

Add to `apps/web/components/resource-workbench.tsx`:

```tsx
import {
  FirstOpenedResourceLayout,
  FitReadyResourceLayout,
  type ResourceSummary,
} from "@/components/resource-watch-plan-layout";
import { formatTimestamp, VERDICT_LABEL } from "@/components/resource-fit-panel";
```

If `ResourceFitPanel` is already imported from the same file, combine the imports:

```tsx
import {
  ResourceFitPanel,
  formatTimestamp,
  VERDICT_LABEL,
} from "@/components/resource-fit-panel";
```

- [ ] **Step 3: Build a `ResourceSummary` inside `ResourceWorkbench`**

Add before `return` in `ResourceWorkbench`:

```tsx
const resourceSummary: ResourceSummary = {
  title: metadata.title,
  channelName: metadata.channelName,
  durationLabel:
    metadata.durationSeconds !== null ? formatDuration(metadata.durationSeconds) : "",
  publishedLabel: formatDate(metadata.publishedAt),
  transcriptAvailable,
  fetchedAtLabel: new Date(provenance.fetchedAt).toLocaleTimeString(),
  metadataSourceLabel:
    provenance.metadataSource === "youtube-data-api" ? "YouTube API" : "oEmbed",
  stale: freshness.isStale,
  resumed,
};

const player = canPlayVideo ? (
  <EmbeddedYouTubePlayer ref={playerRef} videoId={videoId} title={metadata.title} />
) : (
  <ResourcePlaybackUnavailable
    reason={
      provenance.source !== "youtube"
        ? "This resource type doesn't have an embedded player yet. The Recommended Segments below still apply."
        : "We couldn't load the video id for this resource. The Recommended Segments below still apply."
    }
  />
);

const candidatesStatus = <CandidatesStatus state={candidatesState} />;
const outcomeSelectionView = (
  <OutcomeSelectionPanel
    model={outcomeModel}
    selection={outcomeSelection}
    refinedLabel={refinedPrimaryLabel}
    onSelectPrimary={handleSelectPrimary}
    onToggleSecondary={handleToggleSecondary}
    onRefinedLabelChange={handleRefinedLabelChange}
  />
);
const calibrationView = outcomeSelection.primaryOutcome ? (
  <LearnerCalibration
    state={calibration}
    onChange={setCalibration}
    primaryOutcomeLabel={outcomeSelection.primaryOutcome.label}
  />
) : null;
```

- [ ] **Step 4: Render first-opened layout while no computed fit is visible**

Replace the existing large JSX return in `ResourceWorkbench` with:

```tsx
const visibleComputedFit =
  fitState.kind === "computed"
    ? fitState
    : fitState.kind === "pending" && fitState.previousComputed
      ? { ...fitState.previousComputed, isRefreshing: true }
      : null;

if (!visibleComputedFit) {
  return (
    <FirstOpenedResourceLayout
      resource={resourceSummary}
      player={player}
      candidatesStatus={candidatesStatus}
      outcomeSelection={outcomeSelectionView}
      calibration={calibrationView}
      onBack={onReset}
    />
  );
}

return (
  <ComputedFitWatchPlan
    fitState={visibleComputedFit}
    currentCalibration={calibration}
    currentOutcome={{
      label: primaryOutcome?.label ?? visibleComputedFit.outcomeSnapshot.label,
      bloomLevel: primaryOutcome?.bloomLevel ?? visibleComputedFit.outcomeSnapshot.bloomLevel,
      rationale:
        outcomeSelection.candidates.find(
          (c) => c.id === primaryOutcome?.candidateId,
        )?.rationale ?? visibleComputedFit.outcomeSnapshot.rationale,
    }}
    onStart={startFit}
    resourceId={resourceId}
    resource={resourceSummary}
    player={player}
    onJumpToSegment={seekToSegment}
  />
);
```

- [ ] **Step 5: Rename `ComputedFitSection` to `ComputedFitWatchPlan` and use `FitReadyResourceLayout`**

Change the component signature to accept `resource` and `player`:

```tsx
function ComputedFitWatchPlan({
  fitState,
  currentCalibration,
  currentOutcome,
  onStart,
  resourceId,
  resource,
  player,
  onJumpToSegment,
}: {
  fitState: ComputedFitSectionState;
  currentCalibration: CalibrationState;
  currentOutcome: { label: string; bloomLevel: string; rationale: string };
  onStart: () => void;
  resourceId: string;
  resource: ResourceSummary;
  player: React.ReactNode;
  onJumpToSegment?: (startSeconds: number) => void;
}) {
```

At the end of the component, replace the current `<div className="space-y-6">...</div>` with:

```tsx
const firstRecommendedIndex = fitState.fit.topRecommendedSegmentIndexes[0];
const firstRecommendedSegment =
  typeof firstRecommendedIndex === "number"
    ? fitState.fit.segments[firstRecommendedIndex]
    : undefined;
const firstSegmentStartLabel = firstRecommendedSegment
  ? formatTimestamp(firstRecommendedSegment.startSeconds)
  : null;

return (
  <FitReadyResourceLayout
    resource={resource}
    player={player}
    outcomeLabel={snapshotOutcomeLabel}
    fitVerdictLabel={VERDICT_LABEL[fitState.fit.wholeResourceFit.verdict]}
    fitRationale={fitState.fit.wholeResourceFit.rationale}
    firstSegmentStartLabel={firstSegmentStartLabel}
    onStartFirstSegment={
      firstRecommendedSegment && onJumpToSegment
        ? () => onJumpToSegment(firstRecommendedSegment.startSeconds)
        : undefined
    }
    snapshotNotice={
      <AnalysisSnapshotNotice
        basis={snapshotBasis}
        isStale={isStale}
        reasons={staleReasons}
        isRefreshing={fitState.isRefreshing ?? false}
        onRefresh={onStart}
      />
    }
    segmentList={
      <ResourceFitPanel
        fit={fitState.fit}
        isStale={isStale}
        onRecompute={onStart}
        isRecomputing={fitState.isRefreshing ?? false}
        onJumpToSegment={onJumpToSegment}
      />
    }
    refreshFailure={
      fitState.refreshFailureMessage ? (
        <div
          role="status"
          className="rounded-md border border-destructive/50 bg-destructive/5 p-3 text-sm"
        >
          <p className="font-medium text-destructive">Refresh did not complete</p>
          <p className="mt-1 text-muted-foreground">
            Keeping the prior guidance visible. {fitState.refreshFailureMessage}
          </p>
        </div>
      ) : null
    }
    secondaryAnalysis={
      <>
        <LearningQueuePanel
          resourceId={resourceId}
          primaryOutcomeLabel={snapshotOutcomeLabel}
          fit={fitState.fit}
          extraItems={evidenceItems}
        />
        <EvidenceDesignPanel
          design={evidenceDesign}
          primaryOutcomeLabel={snapshotOutcomeLabel}
        />
        <LearningGapsPanel
          resourceId={resourceId}
          primaryOutcomeLabel={snapshotOutcomeLabel}
          fit={fitState.fit}
          calibration={fitState.calibrationSnapshot}
        />
        <EvidenceAssessmentPanel
          primaryOutcomeLabel={snapshotOutcomeLabel}
          evidenceDesign={evidenceDesign}
        />
      </>
    }
  />
);
```

- [ ] **Step 6: Run targeted tests**

Run:

```bash
bun run test __tests__/resource-watch-plan-layout.test.tsx __tests__/resource-fit-panel.test.tsx __tests__/client-bundle-boundary.test.ts
```

Expected: PASS.

## Task 4: Verify Browser Layout

**Files:**
- No planned file edits unless verification finds a layout bug.

- [ ] **Step 1: Start the web dev server**

Run:

```bash
bun run dev
```

Expected: Next reports a local URL such as `http://localhost:3000` or `http://localhost:3001`.

- [ ] **Step 2: Open a real imported resource**

Open the current resource URL in the browser.

Expected first-opened state:

- Video is visible in the left/main column.
- Objective setup is visible in the right rail.
- Import metadata is under `Resource details`.
- The page no longer shows the full old vertical step stack as the first viewport.

Expected fit-ready state:

- Outcome, watch value, and next action summary cards appear above the video/watch plan.
- Primary action says `Start watching at <timestamp>`.
- Details such as learning queue, evidence design, gaps, and evidence assessment are inside `Review details`.

- [ ] **Step 3: Run final checks**

Run:

```bash
bun run typecheck
bun run test __tests__/resource-watch-plan-layout.test.tsx __tests__/resource-fit-panel.test.tsx __tests__/client-bundle-boundary.test.ts __tests__/evidence-assessment.test.ts
```

Expected: PASS.

## Self-Review

- Spec coverage: covers first-opened, objective-settings-done, and watching-oriented fit-ready states. The first iteration represents "watching" through segment seek and watch guidance; richer transcript-following can be a later task.
- Placeholder scan: no TBD/TODO placeholders.
- Type consistency: `ResourceSummary`, `FirstOpenedResourceLayout`, and `FitReadyResourceLayout` are defined before being used by `ResourceWorkbench`.
