/**
 * PROTOTYPE (throwaway) — "What does a teaching turn look like?" (#155).
 * Inline sample data and the working-name vocabulary. No DB, no AI.
 */
import type { MapEdge, MapNode, ProgressState } from "@/lib/learning/schemas";

// ---------------------------------------------------------------------------
// Working names the learner picks between (#155 asks for the choice).
// ---------------------------------------------------------------------------

export type Names = {
  mode: "untangle" | "scribble";
  edge: "finding" | "hunt";
  fact: "fact" | "nugget" | "claim";
  words: "map" | "plain" | "ink" | "light";
  verdicts: "a" | "b";
};

export const DEFAULT_NAMES: Names = { mode: "untangle", edge: "finding", fact: "fact", words: "map", verdicts: "a" };

/** Three-step confidence vocabularies. Index 0 = least sure of the route. */
export const WORD_SETS: Record<Names["words"], { label: string; words: [string, string, string] }> = {
  map: { label: "foggy → sketched → charted", words: ["foggy", "sketched", "charted"] },
  plain: { label: "tentative → fairly sure → confident", words: ["tentative", "fairly sure", "confident"] },
  ink: { label: "faint → pencilled → inked", words: ["faint", "pencilled", "inked"] },
  light: { label: "dim → dawning → clear", words: ["dim", "dawning", "clear"] },
};

export const VERDICT_SETS = {
  /** From the map's Decisions so far / the first resolution comment on #152. */
  a: { label: "That's it · Partly · Not quite · That's the edge", it: "That's it.", partly: "Partly.", notquite: "Not quite.", edge: "That's the edge." },
  /** From the second resolution comment on #152 (no "Partly" verdict). */
  b: { label: "That holds · That doesn't hold · (no Partly)", it: "That holds.", partly: "The first half holds.", notquite: "That doesn't hold.", edge: "That's new ground." },
} as const;

export function terms(n: Names) {
  const mode = n.mode === "untangle" ? "Untangle" : "Scribble";
  return {
    mode,
    modeVerb: n.mode === "untangle" ? "Untangle this" : "Scribble this out",
    session: n.mode === "untangle" ? "an Untangle" : "a Scribble",
    edge: n.edge === "finding" ? "Edge Finding" : "Edge hunt",
    fact: n.fact === "fact" ? "Fact" : n.fact === "nugget" ? "Nugget" : "Claim",
    factLower: n.fact,
    words: WORD_SETS[n.words].words,
    verdict: VERDICT_SETS[n.verdicts],
  };
}
export type Terms = ReturnType<typeof terms>;

// ---------------------------------------------------------------------------
// The goal-first outcome and its Route
// ---------------------------------------------------------------------------

export const OUTCOME = "Explain how attention lets a transformer decide which words matter";
export const GOAL_ID = "attention";

export type Stop = {
  id: string;
  label: string;
  /** Why this stop is on the Route, in one warm sentence. */
  why: string;
  /** Progress State the learner already holds for this concept (learner-wide map). */
  held: ProgressState;
  /** Broadly's confidence about this part: 0 = least sure … 2 = most. */
  confidence: 0 | 1 | 2;
  minutes: number;
};

export const STOPS: Stop[] = [
  { id: "dot-product", label: "Dot product", why: "Attention scores a pair of words with one. You already hold this.", held: "demonstrated", confidence: 2, minutes: 0 },
  { id: "softmax", label: "Softmax", why: "Turns raw scores into weights you can share attention out with.", held: "not-yet", confidence: 1, minutes: 6 },
  { id: "queries-keys", label: "Queries & keys", why: "How a word asks a question and every other word answers it.", held: "not-yet", confidence: 0, minutes: 8 },
  { id: "weighted-sum", label: "Weighted sum of values", why: "What actually gets carried forward once the weights are known.", held: "not-yet", confidence: 0, minutes: 5 },
];

export const MAP_NODES: MapNode[] = [
  { id: GOAL_ID, label: "Attention", role: "goal", bloom: "understand", coverage: "not-covered", description: "Deciding, word by word, which other words to listen to." },
  { id: "dot-product", label: "Dot product", role: "prerequisite", bloom: "apply", coverage: "covered", description: "One number for how much two vectors point the same way." },
  { id: "softmax", label: "Softmax", role: "core", bloom: "understand", coverage: "not-covered", description: "Scores in, positive weights that sum to 1 out." },
  { id: "queries-keys", label: "Queries & keys", role: "core", bloom: "understand", coverage: "not-covered", description: "A word's question, matched against every word's label." },
  { id: "weighted-sum", label: "Weighted sum of values", role: "core", bloom: "apply", coverage: "not-covered", description: "Blend the values by the weights; that blend is the output." },
];

export const MAP_EDGES: MapEdge[] = [
  { from: "dot-product", to: "queries-keys", type: "prerequisite" },
  { from: "queries-keys", to: "softmax", type: "prerequisite" },
  { from: "softmax", to: "weighted-sum", type: "prerequisite" },
  { from: "queries-keys", to: GOAL_ID, type: "part-of" },
  { from: "softmax", to: GOAL_ID, type: "part-of" },
  { from: "weighted-sum", to: GOAL_ID, type: "part-of" },
];

// ---------------------------------------------------------------------------
// The lesson: Hunch → teach → Check (choice) → Check (open) → recap
// ---------------------------------------------------------------------------

export const HUNCH = {
  prompt: "Three words each get a score for how much “sat” should listen to them: 2.0, 1.0 and 0.0. How would you turn those into “how much to listen”?",
  placeholder: "A guess is fine — I'll show you where it lands.",
  /** The teaching answers the hunch in its own words. No verdict, no evidence. */
  resolution:
    "Most people reach for “pick the biggest” or “divide by the total”. Both are close to something real. Here's the move attention actually makes.",
};

export const TEACH = {
  fact: "Softmax turns any list of scores into weights that are all positive and add up to 1, keeping the biggest score the biggest.",
  because: "Because every word needs a share of a fixed amount of attention, and a share can't be negative.",
  steps: [
    { head: "Make every score positive", body: "Raise e to each score: 2.0 → 7.4, 1.0 → 2.7, 0.0 → 1.0. Bigger scores stay bigger, nothing goes below zero." },
    { head: "Share them out", body: "Divide each by the total (11.1): 0.67, 0.24, 0.09. They add up to 1, so they're ready to be used as weights." },
  ],
  bars: [0.67, 0.24, 0.09],
  barLabels: ["the", "cat", "mat"],
};

export type CheckOption = { id: string; text: string; right?: boolean; idea?: string; why?: string };

export const CHECK_CHOICE = {
  id: "c1",
  question: "The scores are 2.0, 1.0 and 0.0. After softmax, which is true?",
  vocab: ["softmax", "scores", "weights", "sum to one"],
  options: [
    { id: "a", text: "They become 1, 0, 0 — the biggest score takes all of it.", idea: "softmax picks a winner", why: "That's “argmax”. Softmax keeps the runner-ups in play: 2.0 vs 1.0 is 0.67 vs 0.24, not 1 vs 0. Attention would be blind to everything but one word." },
    { id: "b", text: "They become three positive weights that add up to 1, with the biggest score still the biggest.", right: true },
    { id: "c", text: "They stay 2.0, 1.0 and 0.0, just rescaled so the biggest is 1.", idea: "softmax is just rescaling", why: "Rescaling by the biggest would give 1, 0.5, 0 — they wouldn't add to 1, and a negative score would stay negative. Softmax's exponent step is what makes everything positive." },
    { id: "idk", text: "I don't know." },
  ] as CheckOption[],
  contrast: {
    ask: "One quick one on your reasoning. If the scores were 2.0 and 1.9 (nearly a tie), would the first word still get everything?",
    options: [
      { id: "yes", text: "Yes — 2.0 is still the biggest.", breaks: true },
      { id: "no", text: "No — they'd end up sharing almost evenly.", breaks: false },
    ],
    repair:
      "Winner-takes-all would make 2.0 and 1.9 wildly different. Softmax treats a near tie as a near tie (0.52 vs 0.48). That's the difference between “the biggest” and “in proportion to”.",
    dropped: "That reasoning holds, so I'm dropping my suspicion. Good — it was a fair thing to wonder.",
  },
  theEdge: "That's new ground. Here's the piece: softmax makes every score positive, then shares them out so they add up to 1 — 2.0, 1.0, 0.0 become 0.67, 0.24, 0.09.",
};

export const CHECK_OPEN = {
  id: "c2",
  question: "In your own words: why run attention scores through softmax instead of using them as weights directly?",
  placeholder: "A sentence or two.",
  vocab: ["softmax", "attention scores", "weights", "negative", "sum to one"],
  /** Mock judge: two parts a good answer holds. */
  parts: [
    { id: "positive", re: /negative|positive|below zero|less than zero/i, held: "Weights can't be negative — the exponent step fixes that.", missing: "Raw scores can go negative, and a share of attention can't." },
    { id: "sum", re: /sum|add up|adds up|total|one\b|100|proportion|share|fraction/i, held: "The weights add up to 1, so they're a fixed amount of attention shared out.", missing: "Softmax makes the weights add up to 1, so they're shares of a fixed amount." },
  ],
};

export const RECAP = {
  stop: "softmax",
  fact: TEACH.fact,
};

export const NEXT = { stop: "queries-keys", label: "Queries & keys", minutes: 8 };
