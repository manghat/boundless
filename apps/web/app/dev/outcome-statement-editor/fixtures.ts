/**
 * PROTOTYPE — throwaway. Fixture data and canned "model" answers for the
 * Outcome Statement editor prototype (#141). Nothing here calls a model or
 * the database; every draft is hand-written so the variants can be judged on
 * shape, not on generation quality.
 */
import type { BloomLevel } from "@/lib/learning/schemas";

export type Kind = BloomLevel;

/** One vocabulary everywhere (#139). Bloom is only named behind "Why this kind?". */
export const KIND_WORDS: Record<Kind, string> = {
  remember: "Recall it",
  understand: "Explain it",
  apply: "Use it",
  analyze: "Take it apart",
  evaluate: "Weigh it up",
  create: "Build with it",
};
export const KINDS: Kind[] = ["remember", "understand", "apply", "analyze", "evaluate", "create"];

/** 2–3 kinds centred on the current one, never all six (#139 §3). */
export function nearbyKinds(kind: Kind): Kind[] {
  const i = KINDS.indexOf(kind);
  if (i === 0) return KINDS.slice(0, 2);
  if (i === KINDS.length - 1) return KINDS.slice(-2);
  return KINDS.slice(i - 1, i + 2);
}

/** A Shown By option: `text` is the learner's voice for the tap, `line` reads after "Shown by:". */
export type ShownByOption = { id: string; text: string; line: string; kind: Kind; capability?: string };

export const PURPOSES = [
  { id: "work", label: "For work", phrase: "for work" },
  { id: "project", label: "A project of mine", phrase: "for a project of yours" },
  { id: "curiosity", label: "Curiosity", phrase: "out of curiosity" },
  { id: "teach", label: "To teach someone", phrase: "so you can teach someone" },
] as const;

export const FAMILIARITY = [
  { id: "new", label: "Brand new to me" },
  { id: "heard-of-it", label: "I’ve heard of it" },
  { id: "used-it", label: "I’ve used it" },
  { id: "teach-it", label: "I could teach it" },
] as const;
export type Familiarity = (typeof FAMILIARITY)[number]["id"];

// ---------------------------------------------------------------------------
// Video path
// ---------------------------------------------------------------------------

export const VIDEO = {
  externalId: "aircAruvnKk",
  title: "But what is a neural network?",
  creator: "3Blue1Brown",
  length: "19 min",
  oneLiner: "A network is just a stack of numbers that learns which pixels matter.",
  summary:
    "Grant builds a digit-recognising network layer by layer: 784 pixels in, ten guesses out, with weights and biases deciding what each neuron lights up for. The animations carry the explanation; the maths arrives gently near the end.",
};

export type Candidate = {
  id: string;
  label: string;
  kind: Kind;
  support: "supported" | "extension";
  payoff: string;
  shownBy: ShownByOption[];
};

export const CANDIDATES: Candidate[] = [
  {
    id: "explain-layers",
    label: "Explain how a network turns pixels into a digit guess",
    kind: "understand",
    support: "supported",
    payoff: "You’ll be able to walk someone from raw pixels to “that’s a 7” without hand-waving.",
    shownBy: [
      { id: "sketch", text: "I can sketch it for a friend, no notes", line: "sketching it for a friend, no notes", kind: "understand" },
      { id: "one-neuron", text: "I can work out what one neuron lights up for", line: "working out what one neuron lights up for", kind: "apply" },
      { id: "spot-wrong", text: "I can spot what’s off in someone else’s explanation", line: "spotting what’s off in someone else’s explanation", kind: "analyze" },
    ],
  },
  {
    id: "weights-biases",
    label: "Use weights and biases to predict what a neuron responds to",
    kind: "apply",
    support: "supported",
    payoff: "You’ll read a tiny network’s numbers and say what pattern it’s looking for.",
    shownBy: [
      { id: "predict", text: "I can predict a neuron’s output for a new image", line: "predicting a neuron’s output for a new image", kind: "apply" },
      { id: "tweak", text: "I can change a bias and say what will happen first", line: "changing a bias and saying what happens first", kind: "apply" },
      { id: "teach-it", text: "I can explain why the bias matters to a classmate", line: "explaining why the bias matters to a classmate", kind: "understand" },
    ],
  },
  {
    id: "build-tiny",
    label: "Build a tiny network that reads your own handwriting",
    kind: "create",
    support: "extension",
    payoff: "You’ll have a few dozen lines of Python that guess digits you drew yourself.",
    shownBy: [
      { id: "my-digit", text: "It guesses a digit I drew myself", line: "it guessing a digit you drew yourself", kind: "create" },
      { id: "no-tutorial", text: "I built it without following a tutorial", line: "building it without following a tutorial", kind: "create" },
      { id: "resize", text: "I can change the layer sizes and explain what changed", line: "changing the layer sizes and explaining what changed", kind: "analyze" },
    ],
  },
  {
    id: "weigh-tool",
    label: "Weigh when a neural network is the right tool for a problem",
    kind: "evaluate",
    support: "extension",
    payoff: "You’ll argue for or against a network on a real problem, and mean it.",
    shownBy: [
      { id: "argue", text: "I can argue for or against one on a real problem", line: "arguing for or against one on a real problem", kind: "evaluate" },
      { id: "compare", text: "I can compare it with a simpler model and pick one", line: "comparing it with a simpler model and picking one", kind: "evaluate" },
    ],
  },
];

/** Kind-first on the video path: a kind chip drafts a capability plus options that fit it (#140 §8). */
export const VIDEO_KIND_DRAFTS: Partial<Record<Kind, { capability: string; shownBy: ShownByOption[] }>> = {
  remember: {
    capability: "Recall the parts of a network and what each one does",
    shownBy: [
      { id: "k-name", text: "I can label a network diagram from memory", line: "labelling a network diagram from memory", kind: "remember" },
      { id: "k-define", text: "I can say what a weight and a bias are, no notes", line: "saying what a weight and a bias are, no notes", kind: "remember" },
    ],
  },
  understand: { capability: CANDIDATES[0]!.label, shownBy: CANDIDATES[0]!.shownBy.filter((o) => o.kind === "understand").concat(CANDIDATES[1]!.shownBy[2]!) },
  apply: { capability: CANDIDATES[1]!.label, shownBy: CANDIDATES[1]!.shownBy.filter((o) => o.kind === "apply") },
  analyze: {
    capability: "Take apart why a network mistakes one digit for another",
    shownBy: [
      { id: "k-why-wrong", text: "I can explain why it read my 4 as a 9", line: "explaining why it read a 4 as a 9", kind: "analyze" },
      { id: "k-layers", text: "I can say which layer is to blame for a mistake", line: "saying which layer is to blame for a mistake", kind: "analyze" },
    ],
  },
  evaluate: { capability: CANDIDATES[3]!.label, shownBy: CANDIDATES[3]!.shownBy },
  create: { capability: CANDIDATES[2]!.label, shownBy: CANDIDATES[2]!.shownBy.filter((o) => o.kind === "create") },
};

// ---------------------------------------------------------------------------
// Goal-first path: one canned "model call" after the purpose tap (#140 §2)
// ---------------------------------------------------------------------------

const VAGUE = /^(learn|understand|know|get (better|good) at|master|study|figure out)\b/i;

export function vagueVerb(text: string): string | null {
  const m = text.trim().replace(/^i (want|would like) to (be able to )?/i, "").match(VAGUE);
  return m ? m[0].toLowerCase() : null;
}

function topicOf(goal: string): string {
  return goal
    .trim()
    .replace(/^i (want|would like) to (be able to )?/i, "")
    .replace(VAGUE, "")
    .replace(/^(how to|about)\s+/i, "")
    .trim() || "it";
}

const GOAL_SEEDS: { match: RegExp; options: ShownByOption[] }[] = [
  {
    match: /react/i,
    options: [
      { id: "g-app", text: "I built a small app that fetches live data, without a tutorial", line: "building a small app that fetches live data, no tutorial", kind: "create", capability: "Build a small React app that fetches live data" },
      { id: "g-rerender", text: "I can explain to a teammate when a component re-renders", line: "explaining to a teammate when a component re-renders", kind: "understand", capability: "Explain when and why a React component re-renders" },
      { id: "g-debug", text: "I can fix a bug in someone else’s component", line: "fixing a bug in someone else’s component", kind: "apply", capability: "Debug state and effects in an existing React component" },
    ],
  },
  {
    match: /transformer|attention|llm/i,
    options: [
      { id: "g-whiteboard", text: "I can whiteboard how attention works for a colleague", line: "whiteboarding how attention works for a colleague", kind: "understand", capability: "Explain how attention lets a transformer use context" },
      { id: "g-paper", text: "I can read a new model paper and follow the architecture", line: "reading a new model paper and following the architecture", kind: "analyze", capability: "Take apart a new transformer architecture from its paper" },
      { id: "g-mini", text: "I trained a tiny one on my own text", line: "training a tiny one on your own text", kind: "create", capability: "Build and train a tiny transformer on your own text" },
    ],
  },
];

/** Goal + purpose → 2–3 Shown By options that differ in meaning. Broad purposes spread across kinds (#140 §9). */
export function draftShownByForGoal(goal: string, purpose: string | null): ShownByOption[] {
  const seed = GOAL_SEEDS.find((s) => s.match.test(goal));
  const topic = topicOf(goal);
  const options =
    seed?.options ?? [
      { id: "g-explain", text: `I can explain ${topic} to a friend, no notes`, line: `explaining ${topic} to a friend, no notes`, kind: "understand" as Kind, capability: `Explain the core ideas of ${topic}` },
      { id: "g-use", text: `I can use ${topic} on a problem I haven’t seen`, line: `using ${topic} on a problem you haven’t seen`, kind: "apply" as Kind, capability: `Use ${topic} on an unfamiliar problem` },
      { id: "g-make", text: `I made something small with ${topic}`, line: `making something small with ${topic}`, kind: "create" as Kind, capability: `Build something small with ${topic}` },
    ];
  // A project leans hands-on: lead with the build option. Work and exams stay spread.
  if (purpose === "project") return [...options].sort((a, b) => Number(b.kind === "create") - Number(a.kind === "create"));
  return options;
}

export function goalKindDraft(goal: string, kind: Kind): { capability: string; shownBy: ShownByOption[] } {
  const all = draftShownByForGoal(goal, null);
  const fit = all.filter((o) => o.kind === kind);
  const topic = topicOf(goal);
  if (fit[0]) return { capability: fit[0].capability!, shownBy: fit };
  const verb = KIND_WORDS[kind].replace(" it", "");
  return {
    capability: `${verb} ${topic}`,
    shownBy: [
      { id: `gk-${kind}-1`, text: `I can ${verb.toLowerCase()} ${topic} without looking anything up`, line: `${verb.toLowerCase()}ing ${topic} without looking anything up`, kind },
      { id: `gk-${kind}-2`, text: `I can ${verb.toLowerCase()} ${topic} for someone else`, line: `doing it for someone else`, kind },
    ],
  };
}

// ---------------------------------------------------------------------------
// Workspace: an existing outcome and the edit classifier (#143 §2)
// ---------------------------------------------------------------------------

export const WORKSPACE = {
  headline: "Build a small React app that fetches live data",
  capability: "Build a small React app that fetches live data",
  shownBy: "building it without following a tutorial",
  purpose: "project",
  kind: "create" as Kind,
  kindSource: "inferred" as const,
};

export type EditKind = "none" | "rewording" | "refinement" | "redirect";

const STOP = new Set(["a", "an", "the", "to", "and", "of", "that", "with", "my", "own", "i", "it", "in", "for", "be", "able", "want"]);
const words = (s: string) => new Set(s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w && !STOP.has(w)));

/** A crude stand-in for "Broadly re-derives the parts": word overlap with the current capability. */
export function classifyEdit(capability: string, next: string): { kind: EditKind; capability: string; kindHint: Kind | null } {
  const a = words(capability);
  const b = words(next);
  if (!next.trim() || next.trim() === capability.trim()) return { kind: "none", capability, kindHint: null };
  const shared = [...b].filter((w) => a.has(w)).length;
  const overlap = shared / Math.max(1, Math.min(a.size, b.size));
  const secondCapability = /\b(and also|as well as|plus)\b/i.test(next);
  const hint: Kind | null = /\bexplain|teach\b/i.test(next) ? "understand" : /\bdebug|fix\b/i.test(next) ? "apply" : /\bbuild|make\b/i.test(next) ? "create" : null;
  if (secondCapability || overlap < 0.3) return { kind: "redirect", capability: next.trim(), kindHint: hint };
  // Same content words, nothing added → wording only.
  if (b.size <= a.size + 1 && [...b].every((w) => a.has(w) || w.length < 4)) return { kind: "rewording", capability, kindHint: null };
  return { kind: "refinement", capability: next.trim(), kindHint: hint };
}

export const EDIT_PRESETS: { label: string; text: string }[] = [
  { label: "Reword", text: "Build my own small React app that pulls in live data" },
  { label: "Narrow it", text: "Build a small React app that fetches live data and handles loading and errors" },
  { label: "Redirect", text: "Build a small Svelte app with server-side rendering" },
];

export function redraftForKind(kind: Kind): { capability: string; shownBy: ShownByOption } {
  const o = GOAL_SEEDS[0]!.options.find((x) => x.kind === kind);
  if (o) return { capability: o.capability!, shownBy: o };
  const g = goalKindDraft("learn React", kind);
  return { capability: g.capability, shownBy: g.shownBy[0]! };
}

// ---------------------------------------------------------------------------
// Words
// ---------------------------------------------------------------------------

export function youVoice(s: string): string {
  return s
    .replace(/\bI’ve\b/g, "you’ve")
    .replace(/\bI'd\b|\bI’d\b/g, "you’d")
    .replace(/\bI\b/g, "you")
    .replace(/\bmy\b/gi, "your")
    .replace(/\bmyself\b/gi, "yourself")
    .replace(/^It\b/, "it");
}

export function lowerFirst(s: string): string {
  return s ? s[0]!.toLowerCase() + s.slice(1) : s;
}

export function whyThisKind(kind: Kind, shownBy: string | null, purposePhrase: string | null): string {
  const bloom = { remember: "Remember", understand: "Understand", apply: "Apply", analyze: "Analyse", evaluate: "Evaluate", create: "Create" }[kind];
  const because = shownBy ? `you’d show it by ${shownBy}` : "of how you put it";
  return `${KIND_WORDS[kind]}, because ${because}${purposePhrase ? `, ${purposePhrase}` : ""}. (In Bloom’s taxonomy that’s “${bloom}”: a kind of capability, not a rank.)`;
}
