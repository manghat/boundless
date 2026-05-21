export type MockOutcomeCandidate = {
  id: string;
  label: string;
  bloomLevel: "remember" | "understand" | "apply" | "analyze" | "evaluate" | "create";
};

export type MockResourceSegment = {
  id: string;
  label: string;
  startSeconds: number;
  endSeconds: number;
  fitReason: string;
};

export type MockLearningResource = {
  id: string;
  title: string;
  channelName: string;
  durationSeconds: number;
  summary: string;
  outcomeCandidates: MockOutcomeCandidate[];
  segments: MockResourceSegment[];
  url: string;
};

export function buildMockLearningResource(url: string): MockLearningResource {
  return {
    id: `mock-${Date.now()}`,
    url,
    title: "CSS Grid Layout — From Zero to Production",
    channelName: "Web Dev Simplified",
    durationSeconds: 2460,
    summary:
      "A comprehensive walkthrough of CSS Grid, covering grid containers, tracks, areas, and responsive patterns. Suitable for learners who already understand CSS basics.",
    outcomeCandidates: [
      {
        id: "oc-1",
        label: "Explain how CSS Grid tracks and areas structure a two-dimensional layout",
        bloomLevel: "understand",
      },
      {
        id: "oc-2",
        label: "Apply CSS Grid to build a responsive page layout without media queries",
        bloomLevel: "apply",
      },
      {
        id: "oc-3",
        label: "Analyze layout breakdowns and select the grid properties that resolve them",
        bloomLevel: "analyze",
      },
    ],
    segments: [
      {
        id: "seg-1",
        label: "Grid container fundamentals",
        startSeconds: 0,
        endSeconds: 480,
        fitReason: "Covers core concepts directly supporting outcome candidates 1 and 2",
      },
      {
        id: "seg-2",
        label: "Named grid areas and template layout",
        startSeconds: 480,
        endSeconds: 1200,
        fitReason: "Demonstrates production-ready area syntax for outcome candidate 2",
      },
      {
        id: "seg-3",
        label: "Responsive grid without media queries",
        startSeconds: 1200,
        endSeconds: 1800,
        fitReason: "High-fit for outcome candidate 2; introduces auto-fill and minmax",
      },
    ],
  };
}

export function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (s === 0) return `${m}m`;
  return `${m}m ${s}s`;
}
