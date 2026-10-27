/**
 * PROTOTYPE (throwaway) — generated sample data for the whole-map question (#169).
 * One learner, five overlapping outcomes, ~270 concepts, a few Stacks. No DB.
 * Deterministic: the same picture on every load.
 */
import type { MapNodeRole, ProgressState, RelationshipType } from "@/lib/learning/schemas";

export type Outcome = { id: string; title: string; short: string; color: string; maturity: number };

/** Order matters: it is the ring order, chosen so outcomes that share ideas sit next to each other. */
export const OUTCOMES: Outcome[] = [
  { id: "df", title: "Read the diffusion-models paper", short: "Diffusion paper", color: "var(--color-dusk)", maturity: 0.25 },
  { id: "nn", title: "Explain how neural networks learn", short: "Neural networks", color: "var(--color-living)", maturity: 0.7 },
  { id: "st", title: "Pass the statistics exam", short: "Statistics exam", color: "var(--wm-blue)", maturity: 0.55 },
  { id: "ab", title: "Run Bayesian A/B tests at work", short: "Bayesian A/B", color: "var(--color-ember)", maturity: 0.4 },
  { id: "au", title: "Mix a song at home", short: "Home mixing", color: "var(--wm-rose)", maturity: 0.12 },
];
export const OUTCOME_BY_ID = new Map(OUTCOMES.map((o) => [o.id, o]));

export type Concept = {
  id: string;
  label: string;
  /** Outcomes whose region holds this concept. More than one = a shared concept. */
  outcomes: string[];
  state: ProgressState;
  /** Role comes from the outcome↔concept link, so it differs per outcome. */
  role: Record<string, MapNodeRole>;
  /** This outcome's resources leave a gap here (a per-outcome mark). */
  gapIn?: string;
  /** A possible duplicate living in another outcome: drawn as a Stack. */
  stackWith?: string;
  facts: string[];
  /** How sure Broadly is of its read of the learner's state with this concept (working words). */
  confidence: Confidence;
};
export type Confidence = "foggy" | "sketched" | "charted";
export const CONFIDENCE_ORDER: Confidence[] = ["foggy", "sketched", "charted"];
export type Fact = { id: string; concept: string; text: string };
/** One argument: the premises jointly entail the conclusion. Two arguments for one conclusion are two chains. */
export type Chain = { id: string; premises: string[]; conclusion: string };
export type Edge = { key: string; from: string; to: string; type: RelationshipType; cross: boolean };

const SHARED: [string, string[]][] = [
  ["Gradient descent", ["nn", "df"]], ["Backpropagation", ["nn", "df"]], ["Attention", ["nn", "df"]],
  ["Embedding", ["nn", "df"]], ["Loss function", ["nn", "df"]], ["Chain rule", ["nn", "df"]], ["Latent space", ["df", "nn"]],
  ["Linear regression", ["nn", "st"]], ["Regularization", ["nn", "st"]], ["Bias–variance tradeoff", ["nn", "st"]], ["Mean squared error", ["nn", "st"]],
  ["Likelihood", ["nn", "ab"]], ["Probability", ["nn", "st", "ab"]],
  ["Bayes’ theorem", ["st", "ab"]], ["Distribution", ["st", "ab"]], ["Variance", ["st", "ab"]], ["Sampling", ["st", "ab"]],
  ["Confidence interval", ["st", "ab"]], ["Hypothesis test", ["st", "ab"]], ["Standard error", ["st", "ab"]],
  ["Central limit theorem", ["st", "ab"]], ["Conjugate prior", ["ab", "st"]], ["Normal distribution", ["st", "df", "ab"]],
  ["Noise", ["df", "au"]], ["Frequency", ["df", "au"]], ["Spectrum", ["df", "au"]], ["Windowing", ["au", "df"]],
  ["Sampling rate", ["au", "st"]], ["Convolution", ["nn", "au"]], ["Gaussian noise", ["df", "st"]],
];

const CORE: Record<string, string[]> = {
  nn: ["Neuron", "Weights and biases", "Activation function", "Forward pass", "Cross-entropy", "Learning rate", "Overfitting", "Batch", "Epoch", "Softmax", "Pooling", "Dropout", "Vanishing gradient"],
  df: ["Forward noising", "Reverse process", "Noise schedule", "Denoising network", "Score function", "U-Net", "Variational bound", "Classifier-free guidance", "Sampling steps", "Frequency decomposition", "Markov chain"],
  st: ["Random variable", "Standard deviation", "p-value", "Correlation", "Overfit models", "Expected value", "Type I error", "Power", "Regression residuals", "Chi-square test"],
  ab: ["Prior belief", "Posterior", "Beta distribution", "Conversion rate", "Credible interval", "Expected loss", "Stopping rule", "Sample size", "Peeking", "Multiple comparisons", "Log loss", "Lift"],
  au: ["Fourier transform", "EQ", "Compression", "Reverb", "Gain staging", "Panning", "Aliasing", "Phase", "Headroom", "Masking", "Noise floor", "Low-cut filter"],
};
const MODS: Record<string, string[]> = {
  nn: ["Stacked", "Residual", "Sparse", "Masked", "Learned", "Normalized", "Recurrent", "Shared", "Tied"],
  df: ["Noised", "Guided", "Conditional", "Stepwise", "Cosine", "Fast", "Learned", "Deterministic"],
  ab: ["Posterior", "Early", "Segment", "Weekly", "Holdout", "Novelty", "Sequential", "Hierarchical"],
  st: ["Sample", "Pooled", "Paired", "Two-tailed", "Joint", "Marginal", "Expected", "Residual"],
  au: ["Parallel", "Bus", "Sidechain", "High-shelf", "Mid-side", "Stereo", "Dry/wet", "Vocal"],
};
const NOUNS: Record<string, string[]> = {
  nn: ["layer", "gradient", "kernel", "unit", "mask", "head", "token", "state", "block", "filter", "schedule", "norm"],
  df: ["schedule", "sampler", "decoder", "encoder", "prior", "trajectory", "step", "score", "residual", "mask", "solver"],
  ab: ["effect", "bound", "interval", "draw", "sample", "variant", "metric", "guardrail", "model", "estimate", "threshold"],
  st: ["mean", "variance", "test", "table", "error", "estimate", "deviation", "mass", "density", "quartile", "outlier"],
  au: ["compression", "EQ", "reverb", "delay", "width", "send", "fader", "tone", "balance", "saturation", "limiter"],
};
const EXCLUSIVE_COUNT: Record<string, number> = { nn: 56, df: 44, st: 46, ab: 42, au: 44 };
const STACKS: [string, string][] = [["Overfitting", "Overfit models"], ["Cross-entropy", "Log loss"], ["Fourier transform", "Frequency decomposition"]];

function rng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function build() {
  const rand = rng(7);
  const concepts: Concept[] = [];
  const byLabel = new Map<string, Concept>();
  const make = (label: string, outcomes: string[]) => {
    const c: Concept = {
      id: `c${concepts.length}`,
      label,
      outcomes,
      state: "not-yet",
      role: {},
      facts: [],
      confidence: "foggy",
    };
    concepts.push(c);
    byLabel.set(label, c);
    return c;
  };

  for (const [label, outs] of SHARED) make(label, outs);
  const exclusive: Record<string, Concept[]> = {};
  for (const o of OUTCOMES) {
    const seen = new Set<string>();
    const labels: string[] = [];
    for (const l of CORE[o.id]!) if (!seen.has(l)) (seen.add(l), labels.push(l));
    outer: for (const m of MODS[o.id]!)
      for (const n of NOUNS[o.id]!) {
        if (labels.length >= EXCLUSIVE_COUNT[o.id]!) break outer;
        const l = `${m} ${n}`;
        if (!seen.has(l) && !byLabel.has(l)) (seen.add(l), labels.push(l));
      }
    exclusive[o.id] = labels.map((l) => make(l, [o.id]));
  }

  // Each outcome's ordered sequence (foundations first); shared ideas are woven in, mostly early.
  const sequence: Record<string, Concept[]> = {};
  for (const o of OUTCOMES) {
    const seq = [...exclusive[o.id]!];
    for (const c of concepts.filter((c) => c.outcomes.length > 1 && c.outcomes.includes(o.id))) {
      seq.splice(Math.floor(rand() * seq.length * 0.7), 0, c);
    }
    sequence[o.id] = seq;
    seq.forEach((c, i) => {
      const f = i / seq.length;
      c.role[o.id] = f < 0.18 ? "prerequisite" : f < 0.5 ? "core" : f < 0.85 ? "supporting" : "next-level";
    });
  }

  // One Progress State per concept per learner.
  for (const c of concepts) {
    const m = Math.max(...c.outcomes.map((o) => OUTCOME_BY_ID.get(o)!.maturity));
    const u = rand();
    const pDem = 0.45 * m;
    const pEng = pDem + 0.4 * m + 0.05;
    const pView = pEng + 0.25;
    c.state = u < pDem ? "demonstrated" : u < pEng ? "engaged" : u < pView ? "in-view" : "not-yet";
    if (rand() < 0.1 && c.state !== "demonstrated") c.gapIn = c.outcomes[0];
  }

  for (const [a, b] of STACKS) {
    const ca = byLabel.get(a)!;
    const cb = byLabel.get(b)!;
    ca.stackWith = cb.id;
    cb.stackWith = ca.id;
  }

  const edges: Edge[] = [];
  const keys = new Set<string>();
  const addEdge = (from: string, to: string, type: RelationshipType) => {
    const key = from < to ? `${from}|${to}` : `${to}|${from}`;
    if (from === to || keys.has(key)) return;
    keys.add(key);
    const a = concepts[+from.slice(1)]!;
    const b = concepts[+to.slice(1)]!;
    edges.push({ key, from, to, type, cross: !a.outcomes.some((o) => b.outcomes.includes(o)) });
  };
  for (const o of OUTCOMES) {
    const seq = sequence[o.id]!;
    seq.forEach((c, i) => {
      if (i === 0) return;
      const pick = (span: number) => seq[Math.max(0, i - 1 - Math.floor(rand() ** 2 * Math.min(i, span)))]!;
      const r = rand();
      addEdge(pick(7).id, c.id, r < 0.55 ? "prerequisite" : r < 0.85 ? "part-of" : "adjacent-to");
      if (rand() < 0.3) addEdge(pick(12).id, c.id, "adjacent-to");
    });
  }
  // Links across outcomes: between concepts that share no outcome. These only draw on the whole map.
  let guard = 0;
  let cross = 0;
  while (cross < 46 && guard++ < 4000) {
    const a = concepts[Math.floor(rand() * concepts.length)]!;
    const b = concepts[Math.floor(rand() * concepts.length)]!;
    if (a.outcomes.some((o) => b.outcomes.includes(o)) || a.stackWith === b.id) continue;
    const r = rand();
    addEdge(a.id, b.id, r < 0.6 ? "adjacent-to" : r < 0.88 ? "prerequisite" : "part-of");
    cross++;
  }
  // Added after everything else, from its own stream, so the picture above is unchanged.
  const r2 = rng(99);
  const CONF: Record<string, [number, number]> = { "not-yet": [0.7, 0.95], "in-view": [0.4, 0.85], engaged: [0.15, 0.6], demonstrated: [0.05, 0.3] };
  for (const c of concepts) {
    const [a, b] = CONF[c.state]!;
    const u = r2();
    c.confidence = u < a ? "foggy" : u < b ? "sketched" : "charted";
    const n = 1 + Math.floor(r2() ** 1.4 * 7);
    const l = c.label.toLowerCase();
    c.facts = [`${l[0]!.toUpperCase()}${l.slice(1)} has a precise definition`, `${l[0]!.toUpperCase()}${l.slice(1)} holds under stated conditions`, `${l[0]!.toUpperCase()}${l.slice(1)} fails outside those conditions`, `${l[0]!.toUpperCase()}${l.slice(1)} follows from earlier ideas`, `A worked case shows ${l}`, `The usual slip with ${l} is avoidable`, `${l[0]!.toUpperCase()}${l.slice(1)} can be said another way`].slice(0, n);
  }

  // Reasoning chains over facts: premises jointly entail a conclusion (borrowed idea: LearnHarness's chains-primary graph).
  // Concept-level "prerequisite" is derived from these, so every prerequisite link is backed by at least one chain.
  const r3 = rng(123);
  const factId = (c: Concept, i: number) => `f${c.id.slice(1)}_${i}`;
  const chains: Chain[] = [];
  const ckeys = new Set<string>();
  const addChain = (premises: string[], conclusion: string) => {
    const key = [...premises].sort().join("&") + ">" + conclusion;
    if (ckeys.has(key) || premises.includes(conclusion)) return;
    ckeys.add(key);
    chains.push({ id: `a${chains.length}`, premises, conclusion });
  };
  const pickFact = (c: Concept, early: boolean) => factId(c, Math.floor(r3() * (early ? Math.min(2, c.facts.length) : c.facts.length - Math.min(1, c.facts.length - 1)) + (early ? 0 : Math.min(1, c.facts.length - 1))));
  const prereqTo = new Map<string, string[]>();
  for (const e of edges) if (e.type === "prerequisite") prereqTo.set(e.to, [...(prereqTo.get(e.to) ?? []), e.from]);
  for (const [to, froms] of prereqTo) {
    const T = concepts[+to.slice(1)]!;
    const pool = [...froms].sort(() => r3() - 0.5);
    while (pool.length) {
      const group = pool.splice(0, pool.length >= 2 && r3() < 0.5 ? 2 : 1).map((id) => concepts[+id.slice(1)]!);
      const concl = pickFact(T, false);
      addChain(group.map((g) => pickFact(g, true)), concl);
      if (r3() < 0.25) addChain(group.map((g) => pickFact(g, true)), concl); // a second, independent argument
    }
  }
  for (const c of concepts) {
    if (c.facts.length >= 3 && r3() < 0.6) addChain([factId(c, 0), factId(c, 1)], factId(c, 2));
    if (c.facts.length >= 5 && r3() < 0.4) addChain([factId(c, 2), factId(c, 3)], factId(c, 4));
  }
  const facts: Fact[] = concepts.flatMap((c) => c.facts.map((text, i) => ({ id: factId(c, i), concept: c.id, text })));
  return { concepts, edges, facts, chains };
}

const built = build();
export const CONCEPTS = built.concepts;
export const EDGES = built.edges;
export const FACTS = built.facts;
export const CHAINS = built.chains;
export const FACT_BY_ID = new Map(FACTS.map((f) => [f.id, f]));
export const factsOf = (conceptId: string) => FACTS.filter((f) => f.concept === conceptId);
/** A chain seen from the concept level: which concepts its premises sit in, and where it concludes. */
export function chainConcepts(ch: Chain) {
  const conclusion = FACT_BY_ID.get(ch.conclusion)!.concept;
  const premises = [...new Set(ch.premises.map((f) => FACT_BY_ID.get(f)!.concept))].filter((c) => c !== conclusion);
  return { premises, conclusion };
}
export const chainsOfConcept = (id: string) => CHAINS.filter((ch) => FACT_BY_ID.get(ch.conclusion)!.concept === id || ch.premises.some((f) => FACT_BY_ID.get(f)!.concept === id));
export const CONCEPT_BY_ID = new Map(CONCEPTS.map((c) => [c.id, c]));
export const membersOf = (outcome: string) => CONCEPTS.filter((c) => c.outcomes.includes(outcome));
export const SHARED_COUNT = CONCEPTS.filter((c) => c.outcomes.length > 1).length;
export const STACK_PAIRS: [string, string][] = CONCEPTS.filter((c) => c.stackWith && c.id < c.stackWith).map((c) => [c.id, c.stackWith!]);

/** Edges touching a concept, with the far end resolved. */
export function neighbours(id: string) {
  return EDGES.filter((e) => e.from === id || e.to === id).map((e) => ({ edge: e, other: CONCEPT_BY_ID.get(e.from === id ? e.to : e.from)! }));
}
