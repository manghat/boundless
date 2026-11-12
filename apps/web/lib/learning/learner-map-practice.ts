/**
 * The learner map, read for practice: which met Facts a session may set, and
 * which mode each is set in. Pure — no IO.
 */
import type { MapConceptEdge, MapRecordSource } from "./learner-map";
import type { OutcomeRegion } from "./learner-map-read";
import type { Verdict } from "./schemas";
import type { PracticeMode } from "./practice";
import { sameWrongIdea } from "./wrong-idea";

export type PracticeFactRecord = { id: string; conceptId: string; statement: string; source: MapRecordSource; createdAt: string | Date };
export type PracticeWatchedMark = { resourceId: string; segmentIndex: number; watchedAt: string | Date };
export type MetPracticeFact = { id: string; conceptKey: string; conceptLabel: string; statement: string; metAt: string };

/**
 * The Facts a Practice Session on this region may set: only Facts the learner
 * has met (taught by an Untangle step, or in a segment they watched; the same
 * rule as `metFactIds`), on the concepts they chose (all of the region's when
 * none), each dated from when it was first met. A merged-away concept's Facts
 * read under the concept it is the Same Idea as. `alsoMet` names Facts known
 * met some other way (a Fact with a due date, such as a converted Follow-up's),
 * dated from when they were met.
 */
export function practiceEligible(
  region: Pick<OutcomeRegion, "nodes" | "conceptIds">,
  chosenKeys: string[],
  facts: PracticeFactRecord[],
  marks: PracticeWatchedMark[],
  aliasOf: Record<string, string> = {},
  alsoMet: Record<string, string> = {},
): MetPracticeFact[] {
  const iso = (d: string | Date) => new Date(d).toISOString();
  const firstWatched = new Map<string, string>();
  for (const m of marks) {
    const k = `${m.resourceId} ${m.segmentIndex}`;
    const at = iso(m.watchedAt);
    if (!firstWatched.has(k) || at < firstWatched.get(k)!) firstWatched.set(k, at);
  }
  const keys = chosenKeys.length ? chosenKeys : Object.keys(region.conceptIds);
  const keyOf = new Map(keys.flatMap((k) => (region.conceptIds[k] ? [[region.conceptIds[k]!, k] as const] : [])));
  const labelOf = new Map(region.nodes.map((n) => [n.id, n.label]));
  return facts.flatMap((f) => {
    const key = keyOf.get(aliasOf[f.conceptId] ?? f.conceptId);
    if (!key) return [];
    const s = f.source;
    const metAt =
      (s.kind === "untangle-step" || s.kind === "straight-to-practice" ? iso(f.createdAt) : s.kind === "video-understanding" && "segmentIndex" in s ? firstWatched.get(`${s.resourceId} ${s.segmentIndex}`) : undefined) ??
      alsoMet[f.id];
    return metAt ? [{ id: f.id, conceptKey: key, conceptLabel: labelOf.get(key) ?? key, statement: f.statement, metAt }] : [];
  });
}

// ---------------------------------------------------------------------------
// Practice: which mode each Fact is set in
// ---------------------------------------------------------------------------

/** What choosing a Fact's practice mode reads of the learner's map (concept ids as they read now). */
export type PracticeModeMap = {
  concepts: { id: string; label: string; definition: string | null }[];
  edges: MapConceptEdge[];
  /** Possible matches waiting as Stacks. */
  stacks: { aId: string; bId: string }[];
  /** Pairs the learner said are Not the same. */
  notSame: { aId: string; bId: string }[];
  chains: { premiseFactIds: string[]; conclusionFactId: string }[];
  /** Facts the learner has met: only these join a chain problem. */
  metFactIds: string[];
  /** The learner's evidence, oldest first. */
  evidence: { factId: string; mode: PracticeMode; verdict: Verdict; cameToMindUnprompted: boolean }[];
  /** Per Fact the learner model reads: every wrong idea shown on it, oldest first, and those still open. No entry: nothing to go on, so nothing to plant. */
  wrongIdeas: Record<string, { past: string[]; open: string[] }>;
};

export type PracticeModePlan = {
  mode: PracticeMode;
  /** The concept a tell-apart problem sets this one beside. */
  contrast: { conceptId: string; label: string; definition: string | null } | null;
  /** The met Facts a chain problem joins it with. */
  withFactIds: string[];
  /** On a Spot the mistake problem: the wrong idea it plants, or null for the model to write one. */
  plant?: string | null;
};

/** A chain problem joins the Fact with at most this many others. */
const CHAIN_WITH = 2;

/**
 * What a Spot the mistake problem on this Fact would plant: the latest wrong
 * idea the learner has moved past, else null for the model to write a common
 * one. Undefined when nothing can be planted: every idea shown is still open,
 * and the model could write one of them in other words, or the learner model
 * doesn't read the Fact.
 */
function plantOf(ideas: PracticeModeMap["wrongIdeas"][string] | undefined): string | null | undefined {
  if (!ideas) return undefined;
  const movedPast = ideas.past.filter((idea) => !ideas.open.some((o) => sameWrongIdea(o, idea)));
  return movedPast.at(-1) ?? (ideas.open.length ? undefined : null);
}

/**
 * Each Fact moves recall → spot the mistake → tell apart → chain. Recall until
 * it last came to mind unprompted; then spot a mistake in a worked answer, at
 * most once a session (`facts` in the order they'll be set: the first takes
 * it, and later Facts go to their next mode), until that last held; then tell
 * it apart from a concept beside it (one the learner said is Not the same,
 * else a Stack, else a sibling part of the same whole) until that last held;
 * then chain it with the met Facts its reasoning chains join. A mode with
 * nothing to work with is skipped; with nothing further, the Fact stays on the
 * last mode it can do, which is never Spot the mistake: it is no piece of the
 * Demonstrated bar, so a Fact that has held it goes on to recall.
 */
export function practiceModes(facts: { id: string; conceptId: string }[], map: PracticeModeMap): Record<string, PracticeModePlan> {
  const concept = new Map(map.concepts.map((c) => [c.id, c]));
  const met = new Set(map.metFactIds);
  const latest = new Map<string, PracticeModeMap["evidence"][number]>();
  for (const e of map.evidence) latest.set(`${e.factId} ${e.mode}`, e);
  const held = (factId: string, mode: PracticeMode) => {
    const e = latest.get(`${factId} ${mode}`);
    return !!e && (mode === "recall" ? e.cameToMindUnprompted : e.verdict === "it");
  };
  const other = (pairs: { aId: string; bId: string }[], id: string) => pairs.flatMap((p) => (p.aId === id ? [p.bId] : p.bId === id ? [p.aId] : []));
  const contrastOf = (id: string): PracticeModePlan["contrast"] => {
    const partOf = map.edges.filter((e) => e.type === "part-of");
    const wholes = new Set(partOf.filter((e) => e.fromConceptId === id).map((e) => e.toConceptId));
    const siblings = partOf.filter((e) => wholes.has(e.toConceptId)).map((e) => e.fromConceptId);
    const pick = [...other(map.notSame, id), ...other(map.stacks, id), ...siblings].find((c) => c !== id && concept.has(c));
    if (!pick) return null;
    const c = concept.get(pick)!;
    return { conceptId: c.id, label: c.label, definition: c.definition };
  };
  const chainedWith = (factId: string) => {
    const out: string[] = [];
    for (const c of map.chains) {
      const all = [...c.premiseFactIds, c.conclusionFactId];
      if (all.includes(factId)) for (const f of all) if (f !== factId && met.has(f) && !out.includes(f)) out.push(f);
    }
    return out.slice(0, CHAIN_WITH);
  };
  let mistakeTaken = false;
  return Object.fromEntries(
    facts.map((f): [string, PracticeModePlan] => {
      const recall: PracticeModePlan = { mode: "recall", contrast: null, withFactIds: [] };
      if (!held(f.id, "recall")) return [f.id, recall];
      const plant = plantOf(map.wrongIdeas[f.id]);
      if (!mistakeTaken && plant !== undefined && !held(f.id, "mistake")) {
        mistakeTaken = true;
        return [f.id, { mode: "mistake", contrast: null, withFactIds: [], plant }];
      }
      const contrast = contrastOf(f.conceptId);
      const tellApart: PracticeModePlan | null = contrast && { mode: "discrimination", contrast, withFactIds: [] };
      if (tellApart && !held(f.id, "discrimination")) return [f.id, tellApart];
      const chain = chainedWith(f.id);
      if (chain.length) return [f.id, { mode: "composition", contrast: null, withFactIds: chain }];
      return [f.id, tellApart ?? recall];
    }),
  );
}
