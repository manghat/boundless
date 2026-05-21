import type { EvidenceDesignOutput } from "./schema.js";

export const evidenceDesignFixture: EvidenceDesignOutput = {
  rubricPreview: [
    {
      criterion: "Accurate notation",
      whatGoodLooksLike:
        "Uses Big-O, Big-Theta, or Big-Omega correctly and does not conflate them.",
    },
    {
      criterion: "Original example",
      whatGoodLooksLike:
        "Applies the notation to an algorithm or problem not shown in the video.",
    },
    {
      criterion: "Explanation of bound choice",
      whatGoodLooksLike:
        "Explains why the chosen bound (upper/tight/lower) is the right one for the context.",
    },
  ],
  reflectionPrompt:
    "Pick an algorithm you already know — any one you like. Write two or three sentences explaining its complexity using asymptotic notation, and say why that bound matters for someone using it.",
  evidenceConversationPlan: {
    turns: [
      {
        prompt: "Can you describe what Big-O notation is capturing in your own words?",
        purpose: "Surface understanding of the upper-bound intuition before testing notation use.",
      },
      {
        prompt: "Give me an example of an algorithm you'd classify as O(n log n) and walk me through why.",
        purpose: "Test apply-level use of the notation on a new example.",
      },
      {
        prompt:
          "If an algorithm is O(n²) in the worst case but O(n) on average, which bound would you advertise to a user and why?",
        purpose:
          "Probe analyze-level thinking about worst-case vs average-case tradeoffs.",
      },
    ],
  },
  creationChallenge: {
    description:
      "Write a short explainer (code comments, a doc, or a diagram) that teaches Big-O notation to someone who has never seen it before. Include at least two worked examples and explain why the notation is useful.",
    payoff:
      "You'll walk away with a reference you can actually use — and explaining something from scratch is one of the fastest ways to find out what you really understand.",
  },
};
