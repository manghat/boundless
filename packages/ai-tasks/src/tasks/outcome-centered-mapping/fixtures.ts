import type { OutcomeCenteredMappingOutput } from "./schema.js";

export const outcomeCenteredMappingFixture: OutcomeCenteredMappingOutput = {
  ontologyNodes: [
    { id: "n1", label: "Asymptotic Analysis", description: "The study of algorithm behavior as input size grows." },
    { id: "n2", label: "Big-O Notation", description: "Upper bound on growth rate." },
    { id: "n3", label: "Big-Theta Notation", description: "Tight bound on growth rate." },
    { id: "n4", label: "Big-Omega Notation", description: "Lower bound on growth rate." },
    { id: "n5", label: "Worst-Case Analysis", description: "Performance bound under the hardest input." },
    { id: "n6", label: "Average-Case Analysis", description: "Expected performance over input distribution." },
    { id: "n7", label: "Formal Proof of Complexity", description: "Rigorous epsilon-delta style correctness arguments." },
  ],
  ontologyEdges: [
    { fromNodeId: "n2", toNodeId: "n1", relationshipType: "part-of", rationale: "Big-O is one of three asymptotic notations.", confidenceSignal: "high" },
    { fromNodeId: "n3", toNodeId: "n1", relationshipType: "part-of", rationale: "Big-Theta is the tight bound complement.", confidenceSignal: "high" },
    { fromNodeId: "n4", toNodeId: "n1", relationshipType: "part-of", rationale: "Big-Omega is the lower bound notation.", confidenceSignal: "high" },
    { fromNodeId: "n5", toNodeId: "n1", relationshipType: "part-of", rationale: "Worst-case is a key analysis mode.", confidenceSignal: "high" },
    { fromNodeId: "n6", toNodeId: "n1", relationshipType: "adjacent-to", rationale: "Average-case complements worst-case.", confidenceSignal: "medium" },
    { fromNodeId: "n7", toNodeId: "n2", relationshipType: "next-level", rationale: "Formal proofs require mastery of informal Big-O first.", confidenceSignal: "medium" },
    { fromNodeId: "n1", toNodeId: "n7", relationshipType: "leaves-gap", rationale: "The video does not cover formal proof techniques.", confidenceSignal: "high" },
  ],
  learningGaps: [
    {
      kind: "coverage",
      label: "Formal proof of Big-O using limit definitions",
      rationale: "The video uses informal definitions only; formal proofs are not demonstrated.",
    },
    {
      kind: "evidence",
      label: "Classify a new algorithm's complexity using all three notations",
      rationale: "No learner practice opportunity is provided in the video.",
    },
    {
      kind: "transfer",
      label: "Apply asymptotic analysis to a domain problem outside the examples shown",
      rationale: "Video examples are limited to sorting and searching; transfer practice is missing.",
    },
  ],
  resourceFit: {
    level: "high",
    rationale:
      "The video directly covers Big-O, Big-Theta, Big-Omega, and worst-case vs average-case — the core concepts for the selected outcome.",
  },
  queueItems: [
    { kind: "segment", label: "Big-O definition and worked examples", segmentId: "seg-181-540" },
    { kind: "segment", label: "Big-Theta and Big-Omega comparison", segmentId: "seg-541-780" },
    { kind: "evidence", label: "Reflection: explain Big-O in your own words with a new example" },
    { kind: "gap", label: "Formal proof of Big-O — exploration pocket" },
  ],
};
