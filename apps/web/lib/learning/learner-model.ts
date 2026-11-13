/**
 * The learner model: for each Fact a learner has met, how well it has landed
 * (its grasp), the wrong ideas still open on it, the teaching angles already
 * tried, and whether the learner is lost (they said so, or the judge read an
 * answer that way). Pure — no IO.
 *
 * It is a fold over Fact events, oldest first. Events come from two places,
 * through the adapters below: `fact_evidence` on the one Learning Map (every
 * outcome writes there, so a Fact landed anywhere counts everywhere), and an
 * Untangle's own steps (angles, "I'm lost", Move on anyway, contrasts).
 *
 * Grasp: unseen → met (taught, or put in front of the learner by Edge
 * Finding) → shaky or landed. The latest real check decides: That's it lands
 * it, anything else leaves it shaky. A That's it that still shows a wrong idea
 * lands only once its contrast breaks the idea; until then it is shaky with
 * the idea open. Move on anyway leaves it shaky. An Edge
 * Finding answer locates the edge before any teaching, so it only ever makes
 * a Fact met: never landed, never shaky.
 */
import { edgeEvidence } from "./edge-finding";
import type { TeachingAngle, Verdict } from "./schemas";
import type { UntangleState } from "./untangle";
import { sameWrongIdea } from "./wrong-idea";

export type Grasp = "unseen" | "met" | "shaky" | "landed";

/** One thing that happened to one Fact. `fact` is whatever names it for the caller: a Route slug in an Untangle, a Fact id on the map. */
export type FactEvent =
  /** `droppedInteractive`: taught on the interactive angle, and its widget was dropped (the angle doesn't count as tried). */
  | { kind: "taught"; fact: string; angle: TeachingAngle | null; droppedInteractive?: boolean }
  /** `lost`: the judge read the answer as lost (the learner said so, or nothing in it engages the Fact). */
  | { kind: "checked"; fact: string; verdict: Verdict; misconception: string | null; missing?: string[]; diagnostic?: boolean; lost?: boolean }
  /** A contrast question broke a wrong idea. `lands`: the check it came from was otherwise right, so the Fact lands once no wrong idea is left open. */
  | { kind: "wrong-idea-broke"; fact: string; belief: string; lands?: boolean }
  | { kind: "lost"; fact: string }
  | { kind: "moved-on"; fact: string };

export type FactModel = {
  fact: string;
  grasp: Grasp;
  /** Wrong ideas shown on this Fact and not yet broken or outgrown, in the words first used. */
  openWrongIdeas: string[];
  /** Each angle once, in the order tried. */
  anglesTried: TeachingAngle[];
  /**
   * An interactive was dropped for this Fact. The interactive angle still
   * isn't tried, but the automatic angle order passes it over, so re-teaches
   * don't loop on a widget that won't build. Let me play with it still asks for it.
   */
  interactiveDropped: boolean;
  /** The learner said they were lost, and the Fact hasn't landed since. */
  lost: boolean;
  /** What the latest real check found missing. Empty once it lands. */
  missing: string[];
  /** Real checks answered (Edge Finding's aren't). */
  checks: number;
};

export type FactModels = ReadonlyMap<string, FactModel>;

const unseen = (fact: string): FactModel => ({ fact, grasp: "unseen", openWrongIdeas: [], anglesTried: [], interactiveDropped: false, lost: false, missing: [], checks: 0 });

function apply(m: FactModel, e: FactEvent): FactModel {
  switch (e.kind) {
    case "taught":
      return {
        ...m,
        grasp: m.grasp === "unseen" ? "met" : m.grasp,
        anglesTried: e.angle && !m.anglesTried.includes(e.angle) ? [...m.anglesTried, e.angle] : m.anglesTried,
        interactiveDropped: m.interactiveDropped || !!e.droppedInteractive,
      };
    case "checked": {
      if (e.diagnostic) return m.grasp === "unseen" ? { ...m, grasp: "met" } : m;
      if (e.verdict === "it" && !e.misconception?.trim()) return { ...m, grasp: "landed", openWrongIdeas: [], lost: false, missing: [], checks: m.checks + 1 };
      const idea = e.misconception?.trim();
      const open = idea && !m.openWrongIdeas.some((w) => sameWrongIdea(w, idea)) ? [...m.openWrongIdeas, idea] : m.openWrongIdeas;
      return { ...m, grasp: "shaky", openWrongIdeas: open, lost: m.lost || !!e.lost, missing: e.missing ?? [], checks: m.checks + 1 };
    }
    case "wrong-idea-broke": {
      const open = m.openWrongIdeas.filter((w) => !sameWrongIdea(w, e.belief));
      return e.lands && !open.length ? { ...m, grasp: "landed", openWrongIdeas: [], lost: false, missing: [] } : { ...m, openWrongIdeas: open };
    }
    case "lost":
      return { ...m, lost: true };
    case "moved-on":
      return m.grasp === "landed" ? m : { ...m, grasp: "shaky" };
  }
}

/** Every Fact the events name, folded oldest first, on top of `start` (what was known before them). */
export function factModels(events: readonly FactEvent[], start: FactModels = new Map()): FactModels {
  const out = new Map<string, FactModel>(start);
  for (const e of events) out.set(e.fact, apply(out.get(e.fact) ?? unseen(e.fact), e));
  return out;
}

/**
 * The angles a step's teaching counts as tried: the angle it took, and the
 * one it took instead when no widget fit the interactive angle. An
 * interactive that was built and dropped doesn't count: that angle is still
 * untried, though the teaching's words were shown. (The drop is kept on the
 * model as `interactiveDropped`, so the automatic angle order passes the
 * interactive over: see `anglesForOrder` in the teaching policy.)
 */
export function anglesTaught(step: { angle?: TeachingAngle; instead?: TeachingAngle | null; interactiveDropped?: string }): TeachingAngle[] {
  if (step.angle === "interactive" && step.interactiveDropped) return [];
  return [step.angle, step.instead].filter((a): a is TeachingAngle => !!a);
}

/**
 * An Untangle's Fact events, by Route slug, in the order they happened: Edge
 * Finding's answers first (diagnostic), then each step's teaching (with its
 * angle), "I'm lost", check, contrast and Move on anyway.
 */
export function untangleFactEvents(state: UntangleState): FactEvent[] {
  const edge: FactEvent[] = state.edge
    ? edgeEvidence(state.edge).map(({ fact, verdict }) => ({ kind: "checked", fact: fact.slug, verdict, misconception: null, diagnostic: true }))
    : [];
  return [
    ...edge,
    ...state.steps.flatMap((s): FactEvent[] => {
      const fact = s.factSlug;
      const out: FactEvent[] = [];
      if (s.teaching) {
        const angles = anglesTaught(s);
        const dropped = s.angle === "interactive" && !!s.interactiveDropped;
        out.push(...(angles.length ? angles : [null]).map((angle): FactEvent => ({ kind: "taught", fact, angle, ...(dropped ? { droppedInteractive: true } : {}) })));
      }
      if (s.lost) out.push({ kind: "lost", fact });
      const j = s.judgement;
      if (j) {
        out.push({ kind: "checked", fact, verdict: j.verdict, misconception: j.misconception, missing: j.missing, ...(j.lost ? { lost: true } : {}) });
        if (j.misconception && s.contrast?.outcome === "broke") out.push({ kind: "wrong-idea-broke", fact, belief: j.misconception, ...(j.verdict === "it" ? { lands: true } : {}) });
      }
      if (s.movedOn) out.push({ kind: "moved-on", fact });
      return out;
    }),
  ];
}

/**
 * The learner model over an Untangle's Route Facts, keyed by slug. `prior` is
 * the model from before this session (stored evidence for these Facts from
 * other sessions, practice and Same Idea merges, by slug: see
 * `loadUntangleFactModels`); the session folds on top, so it has the last word.
 */
export function untangleFactModels(state: UntangleState, prior: FactModels = new Map()): FactModels {
  return factModels(untangleFactEvents(state), prior);
}

/**
 * The Facts an Untangle has settled so far, by how they stand: shaky ones come
 * back for practice soon, landed ones after the first spacing gap. Slugs.
 */
export function untangleFactsToDate(state: UntangleState): { shaky: string[]; landed: string[] } {
  const models = [...untangleFactModels(state).values()];
  return { shaky: models.filter((m) => m.grasp === "shaky").map((m) => m.fact), landed: models.filter((m) => m.grasp === "landed").map((m) => m.fact) };
}

/** One Fact's model; unseen when nothing has happened to it. */
export function factModel(models: FactModels, fact: string): FactModel {
  return models.get(fact) ?? unseen(fact);
}
