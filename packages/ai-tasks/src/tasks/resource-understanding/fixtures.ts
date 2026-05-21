import type { ResourceUnderstandingOutput } from "./schema.js";

export const resourceUnderstandingFixture: ResourceUnderstandingOutput = {
  scope:
    "An introductory YouTube lecture on asymptotic complexity analysis for algorithm design, covering Big-O, Big-Theta, and Big-Omega notation with worked examples.",
  concepts: [
    {
      label: "Big-O notation",
      rationale: "Defined and demonstrated with linear and quadratic examples throughout the video.",
    },
    {
      label: "Big-Theta notation",
      rationale: "Introduced as tight-bound complement to Big-O with a sorting example.",
    },
    {
      label: "Big-Omega notation",
      rationale: "Covered briefly as the lower-bound counterpart; one example given.",
    },
    {
      label: "Worst-case vs average-case analysis",
      rationale: "Discussed in the context of comparing algorithm performance guarantees.",
    },
  ],
  candidateSegments: [
    {
      startSeconds: 0,
      endSeconds: 180,
      summary: "Motivation: why we measure algorithmic efficiency abstractly rather than by clock time.",
      confidenceSignal: "high",
    },
    {
      startSeconds: 181,
      endSeconds: 540,
      summary: "Big-O definition and worked examples: O(n), O(n²), O(log n).",
      confidenceSignal: "high",
    },
    {
      startSeconds: 541,
      endSeconds: 780,
      summary: "Big-Theta and Big-Omega introduced with comparison table.",
      confidenceSignal: "medium",
    },
    {
      startSeconds: 781,
      endSeconds: 960,
      summary: "Worst-case vs average-case discussion with quicksort as example.",
      confidenceSignal: "medium",
    },
  ],
};
