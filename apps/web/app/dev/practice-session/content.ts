/**
 * PROTOTYPE (throwaway) — "What does a practice session look like?" (#156).
 * Inline sample data. No DB, no AI: judging is keyword spotting.
 */
import type { MapEdge, MapNode, ProgressState } from "@/lib/learning/schemas";

export type OutcomeId = "attention" | "backprop" | "pnl";
export type Mode = "recall" | "discrimination" | "composition";
export type Verdict = "it" | "partly" | "notquite" | "edge";

/** Settled in the reconciled resolution on #152. */
export const VERDICT_WORDS: Record<Verdict, string> = { it: "That's it.", partly: "Partly.", notquite: "Not quite.", edge: "That's the edge." };

export const MODE_LABEL: Record<Mode, string> = { recall: "Recall", discrimination: "Tell apart", composition: "Chain" };
export const MODE_HINT: Record<Mode, string> = {
  recall: "Say what you know, with nothing in front of you.",
  discrimination: "Two ideas that are easy to mix up. Which one is this?",
  composition: "A chain of ideas. Walk it from start to finish.",
};

// ---------------------------------------------------------------------------
// The learner's outcomes (three, so the Desk session can mix them)
// ---------------------------------------------------------------------------

export type Outcome = {
  id: OutcomeId;
  title: string;
  short: string;
  /** how the outcome came to be, which decides where practice is offered */
  origin: "goal-first" | "video";
  source?: string;
};

export const OUTCOMES: Record<OutcomeId, Outcome> = {
  attention: { id: "attention", title: "Explain how attention lets a transformer decide which words matter", short: "Attention", origin: "goal-first" },
  backprop: { id: "backprop", title: "Understand how backpropagation trains a neural network", short: "Backpropagation", origin: "video", source: "Backpropagation, intuitively" },
  pnl: { id: "pnl", title: "Read a profit and loss statement without freezing", short: "Profit & loss", origin: "video", source: "How to read a P&L" },
};

// ---------------------------------------------------------------------------
// Maps (one learner-wide set of nodes; each outcome has its own goal)
// ---------------------------------------------------------------------------

const n = (id: string, label: string, role: MapNode["role"], description: string, coverage: MapNode["coverage"] = "covered"): MapNode => ({ id, label, role, bloom: "understand", coverage, description });

export const NODES: Record<OutcomeId, MapNode[]> = {
  attention: [
    n("attention", "Attention", "goal", "Deciding, word by word, which other words to listen to.", "not-covered"),
    n("dot-product", "Dot product", "prerequisite", "One number for how much two vectors point the same way."),
    n("softmax", "Softmax", "core", "Scores in, positive weights that sum to 1 out.", "not-covered"),
    n("queries-keys", "Queries & keys", "core", "A word's question, matched against every word's label.", "not-covered"),
    n("weighted-sum", "Weighted sum of values", "core", "Blend the values by the weights; that blend is the output.", "not-covered"),
  ],
  backprop: [
    n("backprop", "Backpropagation", "goal", "Working out how each weight should change, from the output backwards."),
    n("chain-rule", "Chain rule", "prerequisite", "How a change passes through a chain of steps."),
    n("loss", "Loss", "core", "One number for how wrong the network currently is."),
    n("gradient", "Gradient", "core", "Which way, and how steeply, the loss moves as a weight moves."),
    n("learning-rate", "Learning rate", "core", "How big a step to take against the gradient."),
  ],
  pnl: [
    n("pnl", "Profit & loss", "goal", "A story of what came in, what went out, and what was left."),
    n("revenue", "Revenue", "prerequisite", "Everything customers paid for what you sold."),
    n("gross-margin", "Gross margin", "core", "What is left of revenue after the direct cost of the thing sold."),
    n("net-margin", "Net margin", "core", "What is left after every cost, as a share of revenue."),
  ],
};

export const EDGES: Record<OutcomeId, MapEdge[]> = {
  attention: [
    { from: "dot-product", to: "queries-keys", type: "prerequisite" },
    { from: "queries-keys", to: "softmax", type: "prerequisite" },
    { from: "softmax", to: "weighted-sum", type: "prerequisite" },
    { from: "queries-keys", to: "attention", type: "part-of" },
    { from: "softmax", to: "attention", type: "part-of" },
    { from: "weighted-sum", to: "attention", type: "part-of" },
  ],
  backprop: [
    { from: "chain-rule", to: "gradient", type: "prerequisite" },
    { from: "loss", to: "gradient", type: "prerequisite" },
    { from: "gradient", to: "learning-rate", type: "prerequisite" },
    { from: "gradient", to: "backprop", type: "part-of" },
    { from: "chain-rule", to: "backprop", type: "part-of" },
    { from: "learning-rate", to: "backprop", type: "part-of" },
  ],
  pnl: [
    { from: "revenue", to: "gross-margin", type: "prerequisite" },
    { from: "gross-margin", to: "net-margin", type: "prerequisite" },
    { from: "gross-margin", to: "pnl", type: "part-of" },
    { from: "net-margin", to: "pnl", type: "part-of" },
  ],
};

/** What the learner holds today, learner-wide. Mixed on purpose. */
export const HELD: Record<string, ProgressState> = {
  "dot-product": "demonstrated",
  softmax: "engaged",
  "queries-keys": "engaged",
  "chain-rule": "demonstrated",
  loss: "demonstrated",
  gradient: "engaged",
  revenue: "demonstrated",
  "gross-margin": "engaged",
  "net-margin": "not-yet",
  "learning-rate": "not-yet",
  "weighted-sum": "not-yet",
  attention: "not-yet",
  backprop: "not-yet",
  pnl: "not-yet",
};

export const concepts = (ids: OutcomeId[]) => ids.flatMap((o) => NODES[o]);
export const edgesOf = (ids: OutcomeId[]) => ids.flatMap((o) => EDGES[o]);
export const labelOf = (id: string) => Object.values(NODES).flat().find((x) => x.id === id)?.label ?? id;
export const outcomeOf = (conceptId: string): OutcomeId => (Object.keys(NODES) as OutcomeId[]).find((o) => NODES[o].some((x) => x.id === conceptId))!;

// ---------------------------------------------------------------------------
// What's due (the Desk's "Worth revisiting" becomes the entry to practice)
// ---------------------------------------------------------------------------

export type DueRow = { conceptId: string; line: string; tone?: "recent" | "retry" | "heldup" };

/** One warm line each, never a count, never "overdue". */
export const DUE: DueRow[] = [
  { conceptId: "softmax", line: "A second look, after a gap." },
  { conceptId: "gradient", line: "One to try again, from a different angle." },
  { conceptId: "gross-margin", line: "You met this earlier today. We'll come back to it after a gap.", tone: "recent" },
  { conceptId: "chain-rule", line: "It held up when you used it. Worth confirming it still does.", tone: "heldup" },
];

// ---------------------------------------------------------------------------
// Problems. Each names no target: the prompt poses a situation. `target` is the
// Fact it exercises and is only revealed after the verdict.
// ---------------------------------------------------------------------------

export type Option = { id: string; text: string; right?: boolean; idea?: string; why?: string };
export type Part = { id: string; short: string; re: RegExp; held: string; missing: string };

export type Problem = {
  id: string;
  outcome: OutcomeId;
  concept: string;
  mode: Mode;
  prompt: string;
  kind: "choice" | "open";
  /** discrimination: the two ideas, side by side */
  pair?: [{ label: string; blurb: string }, { label: string; blurb: string }];
  /** composition: premises → conclusion, shown as a chain with the last link open */
  chain?: string[];
  options?: Option[];
  parts?: Part[];
  placeholder?: string;
  vocab: string[];
  /** the Fact this exercises, shown only after the verdict */
  target: string;
  short: string;
  /** rung 1 nudge, rung 2 narrower nudge, rung 3 worked step */
  hints: [string, string, string];
  /** met in the last few hours: its evidence is marked recent */
  recent?: boolean;
  /** an optional question on the reasoning behind a known wrong idea */
  contrast?: { ask: string; options: { id: string; text: string; breaks: boolean }[]; repair: string; dropped: string };
  leadsTo: { label: string; minutes: number };
  /** after a verdict on free text */
  disputeReply?: string;
};

const IDK: Option = { id: "idk", text: "I don't know." };

export const BANK: Problem[] = [
  // ---- Attention ----------------------------------------------------------
  {
    id: "a-softmax",
    outcome: "attention",
    concept: "softmax",
    mode: "recall",
    prompt: "A model scores three words 4, 2 and 2, then passes the scores through one more step before using them to blend. What comes out of that step?",
    kind: "choice",
    options: [
      { id: "a", text: "1, 0, 0 — the biggest score takes everything.", idea: "softmax picks a winner", why: "That would make the model deaf to everything but one word. The tie at 2 stays a tie, and the 4 only leads: roughly 0.79, 0.11, 0.11." },
      { id: "b", text: "Three positive weights that add up to 1, the biggest still the biggest.", right: true },
      { id: "c", text: "4, 2 and 2 shrunk so the biggest becomes 1.", idea: "softmax just rescales", why: "Shrinking by the biggest gives 1, 0.5, 0.5, which add to 2 rather than 1, and a negative score would stay negative. The exponent is what makes everything positive." },
      IDK,
    ],
    vocab: ["softmax", "scores", "weights", "sum to one"],
    target: "Softmax turns any list of scores into positive weights that add up to 1, keeping the biggest the biggest.",
    short: "what softmax does to a list of scores",
    hints: [
      "Think about what the blend needs: shares of a fixed amount.",
      "A share can't be negative, and all the shares together make one whole.",
      "Worked step: take 4, 2, 2. Raise e to each: 54.6, 7.4, 7.4. Divide each by the total, 69.4: 0.79, 0.11, 0.11. Positive, adds to 1, biggest still biggest.",
    ],
    contrast: {
      ask: "One quick one on the reasoning. If the scores were 2.0 and 1.9, almost a tie, would the first still get everything?",
      options: [
        { id: "yes", text: "Yes — it's still the biggest.", breaks: true },
        { id: "no", text: "No — they'd share almost evenly.", breaks: false },
      ],
      repair: "Winner-takes-all would treat 2.0 and 1.9 as worlds apart. Softmax treats a near tie as a near tie (0.52 against 0.48).",
      dropped: "That reasoning holds, so I'm dropping my suspicion. It was a fair thing to wonder.",
    },
    leadsTo: { label: "Queries & keys", minutes: 8 },
  },
  {
    id: "a-qk",
    outcome: "attention",
    concept: "queries-keys",
    mode: "discrimination",
    prompt: "In a sentence about a cat, the word “sat” is working out who did the sitting. Which of these is “sat” doing when it asks that?",
    kind: "choice",
    pair: [
      { label: "Query", blurb: "what a word is looking for" },
      { label: "Key", blurb: "what a word advertises about itself" },
    ],
    options: [
      { id: "a", text: "Query: “sat” is looking for a doer.", right: true },
      { id: "b", text: "Key: “sat” is advertising that it's a verb.", idea: "a word's key is its question", why: "The key is the label every word wears so others can match against it. The question “who did this?” is a query." },
      IDK,
    ],
    vocab: ["query", "key", "match"],
    target: "A word's query is what it is looking for; every word's key is what it offers to be matched against.",
    short: "telling a query from a key",
    hints: [
      "One of these asks, and the other answers.",
      "“sat” is the one asking. What is it asking for?",
      "Worked step: “sat” builds a query (“I need a doer”). Every word has a key (“cat” says “I'm a noun doing things”). The query is matched against each key with a dot product; the best match gets the most weight.",
    ],
    recent: true,
    leadsTo: { label: "Weighted sum of values", minutes: 5 },
  },
  {
    id: "a-vs-argmax",
    outcome: "attention",
    concept: "softmax",
    mode: "discrimination",
    prompt: "A reader wants a model to stay a little curious about the runner-up words instead of ignoring them. Which move does that?",
    kind: "choice",
    pair: [
      { label: "Argmax", blurb: "pick the single biggest score" },
      { label: "Softmax", blurb: "share weight out in proportion" },
    ],
    options: [
      { id: "a", text: "Argmax.", idea: "picking the biggest keeps the others in play", why: "Argmax throws the runner-ups away entirely: they get exactly zero. That is the opposite of staying curious." },
      { id: "b", text: "Softmax.", right: true },
      IDK,
    ],
    vocab: ["argmax", "softmax", "runner-up"],
    target: "Softmax keeps every word in play in proportion to its score; argmax keeps only the winner.",
    short: "softmax against argmax",
    hints: ["Which of these leaves anything for the second place?", "One of them gives the runner-up exactly zero.", "Worked step: scores 3, 2. Argmax gives 1 and 0. Softmax gives 0.73 and 0.27. The runner-up is still heard."],
    leadsTo: { label: "Queries & keys", minutes: 8 },
  },
  {
    id: "a-chain",
    outcome: "attention",
    concept: "weighted-sum",
    mode: "composition",
    prompt: "“sat” has a query and sees every word's key and value. Say, in order, what happens until “sat” has its new meaning.",
    kind: "open",
    chain: ["query against every key", "…", "…", "new meaning for “sat”"],
    parts: [
      { id: "scores", short: "scoring each word against the query", re: /dot|score|match|compare|similar/i, held: "Query against key gives a score per word.", missing: "The query is compared with every key to get a score for each word." },
      { id: "weights", short: "turning scores into weights", re: /softmax|weight|normali|sum to|add up|proportion/i, held: "The scores get shared out as weights.", missing: "The scores pass through softmax to become weights that add to 1." },
      { id: "blend", short: "blending the values by those weights", re: /value|blend|sum|average|mix|combine/i, held: "The values are blended by the weights.", missing: "Each word's value is blended in by its weight; that blend is the new meaning." },
    ],
    placeholder: "A sentence or two, in order.",
    vocab: ["query", "keys", "values", "softmax", "weights"],
    target: "Attention scores a query against every key, softmaxes the scores into weights, and blends the values by them.",
    short: "the whole attention chain, in order",
    hints: ["It happens in three beats: compare, share out, blend.", "Compare the query to each key. Then turn those scores into weights. Then use the weights on something.", "Worked step: dot the query with each key for scores. Softmax the scores into weights. Take the weighted sum of the values. That sum is “sat” with its context folded in."],
    leadsTo: { label: "Many heads at once", minutes: 7 },
    disputeReply: "I re-read it with that. The ordering you gave does put the weights before the blend, so I'm keeping “Partly”, but the missing piece is the middle step.",
  },
  {
    id: "a-why-softmax",
    outcome: "attention",
    concept: "softmax",
    mode: "composition",
    prompt: "Raw attention scores can be negative and can add up to anything. Why does that make them a poor thing to blend with directly, and what fixes it?",
    kind: "open",
    chain: ["scores can be negative", "a share can't be negative", "…"],
    parts: [
      { id: "positive", short: "step that keeps weights positive", re: /negative|positive|below zero|less than zero|exponent/i, held: "Weights can't be negative, and the exponent step fixes that.", missing: "Raw scores can go negative, and a share of attention can't." },
      { id: "sum", short: "step to weights that add up to 1", re: /sum|add up|adds up|total|\bone\b|100|proportion|share|fraction|normali/i, held: "The weights add up to 1, so they're shares of a fixed amount.", missing: "Softmax makes the weights add to 1, so they're shares of a fixed amount." },
    ],
    placeholder: "Finish the chain in your own words.",
    vocab: ["negative", "softmax", "sum to one", "weights"],
    target: "Scores can be negative and unbounded; softmax makes them positive shares of one whole.",
    short: "why scores need softmax before blending",
    hints: ["Picture splitting one pizza among three people. What does each share have to be?", "Each share can't be negative, and the shares together can't be more than the whole.", "Worked step: scores 2, 0, -1. Exponentiate: 7.4, 1, 0.37, all positive. Divide by 8.77: 0.84, 0.11, 0.04. Now they're a pizza cut into three."],
    leadsTo: { label: "Weighted sum of values", minutes: 5 },
    disputeReply: "I re-read it with your argument. You do say the weights need to behave like shares, which is the first half. The second half, that they add to a whole, is still missing, so I'm keeping “Partly”.",
  },
  {
    id: "a-dot",
    outcome: "attention",
    concept: "dot-product",
    mode: "recall",
    prompt: "Two word-vectors point almost the same way, and a third points away from both. Which pair gets the highest score from the step that compares them?",
    kind: "choice",
    options: [
      { id: "a", text: "The two that point almost the same way.", right: true },
      { id: "b", text: "The one pointing away: it's the most different, so it stands out.", idea: "the dot product rewards difference", why: "The dot product is large when vectors agree in direction and negative when they oppose. “Most different” scores lowest, not highest." },
      IDK,
    ],
    vocab: ["dot product", "vectors", "score"],
    target: "The dot product is large when two vectors point the same way, and negative when they oppose.",
    short: "what a dot product measures",
    hints: ["Think about what “agreeing” would look like for two arrows.", "The dot product is a number for how aligned two arrows are.", "Worked step: (1, 0)·(1, 0.1) = 1.0. (1, 0)·(−1, 0) = −1. Aligned scores high, opposed scores negative."],
    leadsTo: { label: "Queries & keys", minutes: 8 },
  },

  // ---- Backpropagation ----------------------------------------------------
  {
    id: "b-chain-rule",
    outcome: "backprop",
    concept: "chain-rule",
    mode: "recall",
    prompt: "A weight nudges a hidden value, and that value nudges the loss. If a tiny nudge to the weight moves the hidden value by 3×, and a tiny nudge to the hidden value moves the loss by 2×, how much does the weight move the loss?",
    kind: "choice",
    options: [
      { id: "a", text: "5×", idea: "rates along a chain add", why: "A chain multiplies: each link scales what the last one passes on. 3 then 2 gives 6×. If rates added, a chain of ten near-zero links could never vanish." },
      { id: "b", text: "6×", right: true },
      { id: "c", text: "1.5×", idea: "you divide to get the overall rate", why: "Dividing would shrink the effect when each link grows it. Two amplifying steps in a row amplify more." },
      IDK,
    ],
    vocab: ["chain rule", "gradient", "multiply"],
    target: "Along a chain, the rates multiply: the effect of the first on the last is the product of each link's effect.",
    short: "how change passes through a chain",
    hints: ["Each link takes what it receives and scales it.", "Scaling a scaled amount is repeated scaling.", "Worked step: nudge the weight by 1. The hidden value moves by 3. The loss moves by 2 for every 1 the hidden value moves, so by 2 × 3 = 6."],
    leadsTo: { label: "Backprop through two layers", minutes: 9 },
  },
  {
    id: "b-gradient",
    outcome: "backprop",
    concept: "gradient",
    mode: "discrimination",
    prompt: "After a bad prediction, the network needs to know which way to nudge a weight. Which of these tells it that?",
    kind: "choice",
    pair: [
      { label: "The loss", blurb: "how wrong the network is right now" },
      { label: "The gradient", blurb: "how the loss changes as a weight changes" },
    ],
    options: [
      { id: "a", text: "The loss.", idea: "a big loss tells you where to go", why: "The loss says how far off you are, not which way to move. Two weights can share a loss and need opposite nudges." },
      { id: "b", text: "The gradient.", right: true },
      IDK,
    ],
    vocab: ["loss", "gradient", "direction"],
    target: "The loss measures how wrong the network is; the gradient says which way and how steeply the loss moves with each weight.",
    short: "the loss against the gradient",
    hints: ["One of these is a single number about the whole network; the other is about one weight.", "Which one has a direction in it?", "Worked step: loss = 0.8 at w = 2. At w = 2.1 the loss is 0.9. The loss said “wrong”; the gradient (+1) says “up makes it worse, so go down”."],
    leadsTo: { label: "Learning rate", minutes: 6 },
  },
  {
    id: "b-chain",
    outcome: "backprop",
    concept: "learning-rate",
    mode: "composition",
    prompt: "The network predicted badly. Say, in order, how a weight in an early layer ends up a little better.",
    kind: "open",
    chain: ["bad prediction", "…", "…", "a better early weight"],
    parts: [
      { id: "loss", short: "measuring the loss at the output", re: /loss|error|how wrong|cost/i, held: "The loss measures how wrong the output is.", missing: "First the loss says how wrong the output was." },
      { id: "back", short: "passing the effect backwards by the chain rule", re: /back|chain|multipl|propagat|earlier|upstream|layer/i, held: "The effect is carried backwards, link by link.", missing: "That error is carried backwards through the layers by the chain rule, giving each weight's gradient." },
      { id: "step", short: "stepping against the gradient", re: /step|nudge|update|against|subtract|learning rate|opposite|downhill/i, held: "Each weight steps against its gradient.", missing: "Each weight is nudged against its gradient, by a step set by the learning rate." },
    ],
    placeholder: "A sentence or two, in order.",
    vocab: ["loss", "gradient", "chain rule", "learning rate"],
    target: "Loss at the output, carried back as gradients by the chain rule, then each weight steps against its gradient.",
    short: "one full learning step, in order",
    hints: ["Three beats: how wrong, who's to blame, what to change.", "Measure, trace backwards, then move.", "Worked step: compute the loss. Multiply rates backwards to get each weight's gradient. Subtract the learning rate times the gradient from each weight."],
    leadsTo: { label: "Backprop through two layers", minutes: 9 },
    disputeReply: "I re-read it with your argument. The backwards trace is in there, but the nudge itself isn't, so I'm keeping “Partly”.",
  },

  // ---- Profit & loss ------------------------------------------------------
  {
    id: "p-margin",
    outcome: "pnl",
    concept: "gross-margin",
    mode: "recall",
    prompt: "A shop sells £200 of goods that cost it £120 to buy in, then pays £30 in rent. What share of its sales is left before rent?",
    kind: "choice",
    options: [
      { id: "a", text: "40%", right: true },
      { id: "b", text: "35%", idea: "rent comes off before the margin", why: "That subtracted the rent too: (200 − 120 − 30) ÷ 200 is the net figure. The margin before rent only takes off what the goods cost." },
      { id: "c", text: "60%", idea: "the margin is the cost as a share of sales", why: "120 ÷ 200 is what the goods cost as a share of sales. What's left is the other 40%." },
      IDK,
    ],
    vocab: ["gross margin", "cost of goods", "revenue"],
    target: "Gross margin is revenue minus the direct cost of what was sold, as a share of revenue.",
    short: "what gross margin leaves",
    hints: ["Which cost belongs to the goods themselves?", "Take only the cost of the goods off the sales, then ask what share is left.", "Worked step: 200 − 120 = 80 left. 80 ÷ 200 = 0.4, so 40%. Rent isn't a cost of the goods, so it waits for later."],
    recent: true,
    leadsTo: { label: "Net margin", minutes: 6 },
  },
  {
    id: "p-gross-net",
    outcome: "pnl",
    concept: "net-margin",
    mode: "discrimination",
    prompt: "A café owner says: “We make good money on every cup, so why is there nothing left at year-end?” Which figure is the owner reading when they say the first half?",
    kind: "choice",
    pair: [
      { label: "Gross margin", blurb: "what's left after the direct cost of the goods" },
      { label: "Net margin", blurb: "what's left after every cost" },
    ],
    options: [
      { id: "a", text: "Gross margin.", right: true },
      { id: "b", text: "Net margin.", idea: "net margin is the per-cup figure", why: "Net margin has rent, wages and everything else taken off, which is exactly where “nothing left” comes from. The per-cup picture is gross." },
      IDK,
    ],
    vocab: ["gross margin", "net margin", "costs"],
    target: "Gross margin ignores overheads; net margin includes them, which is why the two can tell opposite stories.",
    short: "gross margin against net margin",
    hints: ["Which one counts the rent?", "“Good money on every cup” only counts the cup.", "Worked step: cup sells £3, costs £0.90 → £2.10 per cup (gross, 70%). After rent and wages for the year the café is at £0 (net, 0%). Same café, two honest numbers."],
    leadsTo: { label: "Reading a full P&L", minutes: 8 },
  },
];

export const byId = (id: string) => BANK.find((p) => p.id === id)!;

// ---------------------------------------------------------------------------
// Sessions: about 6, interleaved or scoped, recall → discrimination → composition
// ---------------------------------------------------------------------------

export type Scope =
  | { kind: "desk" }
  | { kind: "outcome"; outcome: OutcomeId }
  | { kind: "concepts"; ids: string[] };

const ORDER: Mode[] = ["recall", "discrimination", "composition"];

export function planSession(scope: Scope): Problem[] {
  let pool: Problem[];
  if (scope.kind === "desk") {
    // interleave outcomes
    const ids = ["a-softmax", "b-chain-rule", "p-margin", "a-qk", "b-gradient", "a-chain"];
    pool = ids.map(byId);
  } else if (scope.kind === "outcome") {
    pool = BANK.filter((p) => p.outcome === scope.outcome);
  } else {
    pool = BANK.filter((p) => scope.ids.includes(p.concept));
  }
  const sorted = [...pool].sort((a, b) => ORDER.indexOf(a.mode) - ORDER.indexOf(b.mode));
  return scope.kind === "desk" ? sorted.sort((a, b) => ORDER.indexOf(a.mode) - ORDER.indexOf(b.mode)) : sorted.slice(0, 6);
}

export const scopeLabel = (s: Scope): string =>
  s.kind === "desk" ? "What's due across your outcomes" : s.kind === "outcome" ? `A session on ${OUTCOMES[s.outcome].short}` : `Practising ${s.ids.map(labelOf).join(", ")}`;
