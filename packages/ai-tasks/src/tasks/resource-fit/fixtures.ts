import type { ResourceFitOutput } from "./schema.js";

export const resourceFitHighFitFixture: ResourceFitOutput = {
  wholeResourceFit: {
    verdict: "high",
    rationale:
      "The video directly demonstrates Big-O classification with worked examples that match the learner's 'apply' outcome.",
    confidence: "high",
    salvageNote: null,
  },
  segments: [
    {
      startSeconds: 0,
      endSeconds: 120,
      summary: "Introduction defines asymptotic notation and motivates the comparison.",
      fit: "high",
      rationale: "Sets up the vocabulary the learner needs to classify complexities.",
      tieToOutcome: "Grounds the 'apply' outcome with the right definitions up front.",
      skipReason: null,
      watchNote: null,
      confidence: "high",
    },
    {
      startSeconds: 120,
      endSeconds: 480,
      summary: "Worked examples: O(n), O(n²), O(log n) classified step by step.",
      fit: "high",
      rationale:
        "Each example is exactly the kind of practice the learner needs to internalize the apply-level outcome.",
      tieToOutcome: "Directly trains the apply outcome by walking the classification motion.",
      skipReason: null,
      watchNote: null,
      confidence: "high",
    },
    {
      startSeconds: 480,
      endSeconds: 540,
      summary: "Sponsor read for an unrelated product.",
      fit: "skip",
      rationale: "Marketing content unrelated to the outcome.",
      tieToOutcome: "none",
      skipReason: "A 60-second sponsor break with no learning content.",
      watchNote: null,
      confidence: "high",
    },
    {
      startSeconds: 540,
      endSeconds: 900,
      summary: "Average-case vs worst-case for quicksort with diagrams.",
      fit: "high",
      rationale: "Extends classification into average vs worst case reasoning.",
      tieToOutcome: "Strengthens the apply outcome by showing case-by-case classification.",
      skipReason: null,
      watchNote: null,
      confidence: "medium",
    },
  ],
  topRecommendedSegmentIndexes: [1, 3, 0],
  coverageGaps: [
    {
      description: "Practice problems with feedback — the learner will need exercises to verify mastery.",
      severity: "moderate",
    },
  ],
};

export const resourceFitPartialFitFixture: ResourceFitOutput = {
  wholeResourceFit: {
    verdict: "partial",
    rationale:
      "The video introduces the concepts the learner cares about but does not walk through the decision-making outcome they selected.",
    confidence: "medium",
    salvageNote:
      "Use the first two thirds to ground definitions, then plan a separate decision-case study to reach the 'evaluate' outcome.",
  },
  segments: [
    {
      startSeconds: 0,
      endSeconds: 240,
      summary: "Definitions of tradeoff vocabulary.",
      fit: "high",
      rationale: "Necessary scaffolding for the evaluate-level outcome.",
      tieToOutcome: "Gives the learner the vocabulary they will reason with.",
      skipReason: null,
      watchNote: null,
      confidence: "high",
    },
    {
      startSeconds: 240,
      endSeconds: 600,
      summary: "Short worked example without a decision frame.",
      fit: "partial",
      rationale: "Walks through computation but never fully models the evaluate-level judgment.",
      tieToOutcome: "Loosely related; only partially exercises the target outcome.",
      skipReason: null,
      watchNote:
        "Useful for seeing the computation moves, but pause and write your own decision rationale at the end — the video stops short of that step.",
      confidence: "medium",
    },
  ],
  topRecommendedSegmentIndexes: [0],
  coverageGaps: [
    {
      description: "An end-to-end decision scenario where the learner weighs constraints.",
      severity: "significant",
    },
    {
      description: "Feedback on a learner-authored evaluation argument.",
      severity: "moderate",
    },
  ],
};

export const resourceFitLowFitFixture: ResourceFitOutput = {
  wholeResourceFit: {
    verdict: "low",
    rationale:
      "The video is about a related but distinct topic; only a small framing segment serves the learner's outcome.",
    confidence: "high",
    salvageNote:
      "Watch only the opening framing segment to anchor the vocabulary; the rest will not advance this outcome.",
  },
  segments: [
    {
      startSeconds: 0,
      endSeconds: 90,
      summary: "Framing segment that names the broader landscape the outcome sits inside.",
      fit: "high",
      rationale: "Provides outcome-aligned vocabulary even though the rest of the video diverges.",
      tieToOutcome: "Anchors the learner in the right mental model before they look elsewhere.",
      skipReason: null,
      watchNote: null,
      confidence: "medium",
    },
    {
      startSeconds: 90,
      endSeconds: 900,
      summary: "Deep dive on an adjacent topic the learner has not chosen.",
      fit: "skip",
      rationale: "Off-topic for the selected outcome.",
      tieToOutcome: "None.",
      skipReason: "Detailed coverage of a different outcome the learner has not selected.",
      watchNote: null,
      confidence: "high",
    },
  ],
  topRecommendedSegmentIndexes: [0],
  coverageGaps: [
    {
      description: "All of the apply-level practice the chosen outcome requires.",
      severity: "significant",
    },
    {
      description: "Examples directly matched to the learner's outcome wording.",
      severity: "significant",
    },
  ],
};
