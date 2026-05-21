import type { EvidenceAssessmentOutput } from "./schema.js";

export const evidenceAssessmentFixture: EvidenceAssessmentOutput = {
  assessment:
    "The learner correctly identifies Big-O as an upper bound and applies it to merge sort with an accurate O(n log n) classification. The explanation is clear and uses a new example not shown in the video. The choice of worst-case bound is justified.",
  evidenceCoverage:
    "Covers the understand and apply Bloom levels for the selected outcome. Does not yet demonstrate analyze-level comparison of worst-case vs average-case.",
  suspectedMisconceptions: [
    {
      description:
        "The learner conflates O(n log n) and Θ(n log n), using them interchangeably without noting the distinction.",
      recommendedClarification:
        "Ask the learner whether merge sort is also Ω(n log n) and what that would mean — this surfaces whether they understand tight bounds vs upper bounds.",
    },
  ],
  repairActivities: [
    {
      label: "Revisit Big-Theta vs Big-O with a side-by-side comparison",
      rationale:
        "The suspected conflation of O and Θ suggests the learner may not have a clear mental model of when each applies.",
    },
  ],
  progressUpdateProposal: {
    proposedState: "developing",
    rationale:
      "The learner demonstrates solid understanding and apply-level use of Big-O. The Theta/O conflation prevents a 'demonstrated' rating until clarified.",
    confidenceSignal: "medium",
  },
};
