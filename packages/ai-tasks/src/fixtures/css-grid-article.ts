import type { ResourceUnderstandingOutput } from "../tasks/resource-understanding/schema.js";
import type { OutcomeCandidateGenerationOutput } from "../tasks/outcome-candidate-generation/schema.js";
import type { OutcomeCenteredMappingOutput } from "../tasks/outcome-centered-mapping/schema.js";
import type { EvidenceDesignOutput } from "../tasks/evidence-design/schema.js";
import type { EvidenceAssessmentOutput } from "../tasks/evidence-assessment/schema.js";

export const resourceUnderstanding: ResourceUnderstandingOutput = {
  scope:
    "A comprehensive written guide to CSS Grid Layout covering grid containers, tracks, areas, alignment, and responsive patterns. Suitable for developers with basic CSS knowledge.",
  concepts: [
    { label: "Grid container and grid items", rationale: "Foundational setup covered in the opening sections." },
    { label: "Grid tracks (rows and columns)", rationale: "Defined with fr units, repeat(), and minmax() throughout." },
    { label: "Grid areas and template areas", rationale: "Named areas with grid-template-areas explained with visual examples." },
    { label: "Alignment: justify and align properties", rationale: "Full alignment axis coverage with demos." },
    { label: "Responsive grid patterns", rationale: "auto-fill and auto-fit with minmax() covered for fluid layouts." },
  ],
  candidateSegments: [
    { startSeconds: 0, endSeconds: 0, summary: "Grid container properties and display:grid basics.", confidenceSignal: "high" },
    { startSeconds: 0, endSeconds: 0, summary: "Defining tracks with fr, repeat(), and minmax().", confidenceSignal: "high" },
    { startSeconds: 0, endSeconds: 0, summary: "Named grid areas and template-areas layout.", confidenceSignal: "high" },
    { startSeconds: 0, endSeconds: 0, summary: "Responsive patterns with auto-fill and auto-fit.", confidenceSignal: "medium" },
  ],
};

export const outcomeCandidateGeneration: OutcomeCandidateGenerationOutput = {
  supported: [
    { label: "Build a two-dimensional layout using CSS Grid container and track properties", bloomLevel: "apply", rationale: "The article covers all properties needed to implement a complete grid layout." },
    { label: "Explain how fr units, repeat(), and minmax() interact to define grid tracks", bloomLevel: "understand", rationale: "These are covered in depth with worked examples." },
    { label: "Design a named-area grid layout for a common page structure", bloomLevel: "apply", rationale: "Template areas section provides enough to build and customize." },
  ],
  partial: [],
  extension: [
    { label: "Audit a production layout for grid vs flexbox suitability and justify the choice", bloomLevel: "evaluate", coverageGap: "The article describes Grid features but does not deeply compare when to choose Grid over Flexbox." },
  ],
};

export const outcomeCenteredMapping: OutcomeCenteredMappingOutput = {
  ontologyNodes: [
    { id: "g1", label: "CSS Grid Layout", description: "Two-dimensional layout system for the web." },
    { id: "g2", label: "Grid Container", description: "Element with display:grid that establishes the grid context." },
    { id: "g3", label: "Grid Tracks", description: "Rows and columns defined by the container." },
    { id: "g4", label: "fr Unit", description: "Fractional unit for distributing available space." },
    { id: "g5", label: "Grid Template Areas", description: "Named layout regions defined by a string map." },
    { id: "g6", label: "Grid Alignment", description: "justify-* and align-* properties for placing items." },
    { id: "g7", label: "CSS Flexbox", description: "One-dimensional layout system; adjacent concept." },
  ],
  ontologyEdges: [
    { fromNodeId: "g2", toNodeId: "g1", relationshipType: "part-of", rationale: "Container is the root of every grid.", confidenceSignal: "high" },
    { fromNodeId: "g3", toNodeId: "g1", relationshipType: "part-of", rationale: "Tracks are the structural lines of the grid.", confidenceSignal: "high" },
    { fromNodeId: "g4", toNodeId: "g3", relationshipType: "part-of", rationale: "fr units are the primary track-sizing tool.", confidenceSignal: "high" },
    { fromNodeId: "g5", toNodeId: "g1", relationshipType: "part-of", rationale: "Template areas provide a semantic layout layer.", confidenceSignal: "high" },
    { fromNodeId: "g6", toNodeId: "g1", relationshipType: "part-of", rationale: "Alignment controls how items sit within their cells.", confidenceSignal: "high" },
    { fromNodeId: "g7", toNodeId: "g1", relationshipType: "adjacent-to", rationale: "Flexbox is the complementary one-dimensional layout system.", confidenceSignal: "medium" },
  ],
  learningGaps: [
    { kind: "transfer", label: "Choose between Grid and Flexbox for a given layout requirement", rationale: "The guide focuses on Grid; the decision boundary with Flexbox is not explained." },
    { kind: "evidence", label: "Build a named-area page layout from scratch without reference", rationale: "No hands-on exercise is included in the article." },
  ],
  resourceFit: { level: "high", rationale: "The article comprehensively covers every property needed for the selected layout outcome." },
  queueItems: [
    { kind: "segment", label: "Grid container and tracks introduction" },
    { kind: "segment", label: "Named grid areas with template-areas" },
    { kind: "evidence", label: "Build a simple page layout using named areas" },
    { kind: "gap", label: "Grid vs Flexbox decision guide — exploration pocket" },
  ],
};

export const evidenceDesign: EvidenceDesignOutput = {
  rubricPreview: [
    { criterion: "Correct grid container setup", whatGoodLooksLike: "display:grid is applied to the right element and tracks are intentionally defined." },
    { criterion: "Use of named areas", whatGoodLooksLike: "grid-template-areas is used with matching grid-area assignments on children." },
    { criterion: "Responsive behavior", whatGoodLooksLike: "Layout adapts to narrower viewports without a media query, using fr or minmax." },
  ],
  reflectionPrompt:
    "Describe a layout you've tried to build that was awkward with other approaches. How would CSS Grid have handled it differently?",
  evidenceConversationPlan: {
    turns: [
      { prompt: "When would you reach for CSS Grid instead of a simpler layout tool?", purpose: "Surface understand-level intuition about Grid's two-dimensional purpose." },
      { prompt: "Walk me through how you'd set up a three-column layout where the middle column takes up the remaining space.", purpose: "Test apply-level fr unit usage." },
      { prompt: "If a grid item is spanning multiple rows, which property controls that and why?", purpose: "Probe grid-row / grid-column span knowledge." },
    ],
  },
  creationChallenge: {
    description:
      "Build a simple webpage layout — header, sidebar, main content, footer — using CSS Grid with named areas. It should look reasonable at both desktop and mobile widths.",
    payoff:
      "Named areas make layout intent explicit and easy to change later. You'll have a reusable pattern you can drop into any project.",
  },
};

export const evidenceAssessment: EvidenceAssessmentOutput = {
  assessment:
    "The learner successfully built the four-area layout using grid-template-areas. fr units are used correctly in column sizing. The mobile fallback uses a single-column stacking approach that works but was implemented with an explicit media query rather than auto-fit/minmax.",
  evidenceCoverage:
    "Demonstrates apply-level use of named areas and fr units. Does not yet demonstrate fluid responsiveness without media queries.",
  suspectedMisconceptions: [
    { description: "The learner may believe a media query is always required for responsive grid layouts.", recommendedClarification: "Show auto-fill/auto-fit with minmax() to demonstrate query-free responsiveness." },
  ],
  repairActivities: [
    { label: "Explore auto-fit with minmax() for fluid column sizing", rationale: "Directly addresses the apparent gap around query-free responsiveness." },
  ],
  progressUpdateProposal: {
    proposedState: "developing",
    rationale: "Solid apply-level demonstration on named areas; responsive pattern gap prevents 'demonstrated' for the full outcome.",
    confidenceSignal: "medium",
  },
};
