import type { OutcomeCandidateGenerationOutput } from "./schema.js";

export const outcomeCandidateGenerationFixture: OutcomeCandidateGenerationOutput = {
  supported: [
    {
      label: "Explain Big-O, Big-Theta, and Big-Omega notation with examples",
      bloomLevel: "understand",
      rationale: "All three notations are defined and demonstrated with worked examples in the video.",
    },
    {
      label: "Apply asymptotic notation to classify common algorithm complexities",
      bloomLevel: "apply",
      rationale:
        "The video provides O(n), O(n²), and O(log n) examples that a learner can practice classifying.",
    },
    {
      label: "Compare worst-case and average-case complexity for a given algorithm",
      bloomLevel: "analyze",
      rationale: "The quicksort worst-case vs average-case section supports this analysis outcome.",
    },
  ],
  partial: [
    {
      label: "Evaluate whether a complexity tradeoff is justified for a product constraint",
      bloomLevel: "evaluate",
      rationale:
        "The video introduces worst-case and average-case tradeoffs, but does not fully walk through a defended evaluation.",
      coverageGap:
        "Learners still need a decision scenario where they weigh constraints and justify the tradeoff.",
    },
  ],
  extension: [
    {
      label: "Prove the formal definition of Big-O using epsilon-delta style arguments",
      bloomLevel: "evaluate",
      coverageGap:
        "The video uses informal definitions only; formal proof techniques are not covered.",
    },
    {
      label: "Design an algorithm with provably optimal asymptotic complexity for a novel problem",
      bloomLevel: "create",
      coverageGap:
        "The video covers analysis of existing algorithms; algorithm design is outside its scope.",
    },
  ],
};
