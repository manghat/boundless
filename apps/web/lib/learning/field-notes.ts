/**
 * Field Notes: an outcome's landed Facts, gathered by concept into a short
 * page the learner can scan or print. Pure — no IO; `readFieldNotes` gathers
 * the input. A Fact is on the page or it isn't: no counts, no grasp words.
 */
import { reasoningDepth } from "./learner-map-read";
import type { Grasp } from "./learner-model";
import type { Grounding, MapNodeRole } from "./schemas";

type NotesConcept = { conceptId: string; key: string; label: string; nutshell: string | null; definition: string | null; role: MapNodeRole };
/** `grounding`: the page its Route Fact rested on. A Fact with none, or planned before Grounding, has none here and shows no tap. */
type NotesFact = { factId: string; conceptId: string; statement: string; createdAt: string; grounding?: Grounding | null };
type NotesChain = { premiseFactIds: string[]; conclusionFactId: string };

export type FieldNotesInput = {
  concepts: NotesConcept[];
  /** Every Fact under the concepts, landed or not: a Fact yet to land still carries the reasoning order. Ids are canonical. */
  facts: NotesFact[];
  chains: NotesChain[];
  models: { factId: string; grasp: Grasp }[];
};

export type FieldNotes = {
  /** A kept Nutshell heads its concept; Broadly's definition follows. */
  concepts: { conceptId: string; key: string; label: string; nutshell: string | null; definition: string | null; facts: { factId: string; statement: string; grounding?: Grounding }[] }[];
};

/** Foundations first. */
const ROLE_ORDER: Record<MapNodeRole, number> = { prerequisite: 0, supporting: 1, core: 2, goal: 3, "next-level": 4 };

const oldestFirst = (a: NotesFact, b: NotesFact) => a.createdAt.localeCompare(b.createdAt) || a.factId.localeCompare(b.factId);

/** Whether a Fact, by what it waits on, ends up waiting on itself. */
function waitsOnItself(id: string, waitingOn: Map<string, Set<string>>): boolean {
  const seen = new Set<string>();
  const stack = [...waitingOn.get(id)!];
  while (stack.length) {
    const at = stack.pop()!;
    if (at === id) return true;
    if (seen.has(at)) continue;
    seen.add(at);
    stack.push(...waitingOn.get(at)!);
  }
  return false;
}

/** One concept's Facts, each after the Facts it builds on there. A cycle breaks at its oldest Fact. */
function premisesFirst(facts: NotesFact[], chains: NotesChain[]): NotesFact[] {
  const waitingOn = new Map(facts.map((f) => [f.factId, new Set<string>()]));
  for (const ch of chains) {
    const premises = waitingOn.get(ch.conclusionFactId);
    if (!premises) continue;
    for (const p of ch.premiseFactIds) if (p !== ch.conclusionFactId && waitingOn.has(p)) premises.add(p);
  }
  const left = [...facts].sort(oldestFirst);
  const ordered: NotesFact[] = [];
  while (left.length) {
    const ready = left.findIndex((f) => waitingOn.get(f.factId)!.size === 0);
    const at = ready >= 0 ? ready : left.findIndex((f) => waitsOnItself(f.factId, waitingOn));
    const [fact] = left.splice(at, 1);
    ordered.push(fact!);
    for (const premises of waitingOn.values()) premises.delete(fact!.factId);
  }
  return ordered;
}

export function fieldNotes({ concepts, facts, chains, models }: FieldNotesInput): FieldNotes {
  const landed = new Set(models.filter((m) => m.grasp === "landed").map((m) => m.factId));
  const firstOf = new Map<string, NotesFact>();
  for (const f of facts) if (!firstOf.has(f.factId)) firstOf.set(f.factId, f);
  const unique = [...firstOf.values()];

  const depth = reasoningDepth(
    concepts.map((c) => c.conceptId),
    unique.map((f) => ({ id: f.factId, conceptId: f.conceptId })),
    chains,
  );
  const foundationsFirst = (a: NotesConcept, b: NotesConcept) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role] || depth[a.conceptId]! - depth[b.conceptId]! || a.label.localeCompare(b.label);

  return {
    concepts: [...concepts].sort(foundationsFirst).flatMap(({ role: _role, ...concept }) => {
      const under = premisesFirst(unique.filter((f) => f.conceptId === concept.conceptId), chains);
      const held = under.filter((f) => landed.has(f.factId)).map(({ factId, statement, grounding }) => ({ factId, statement, ...(grounding ? { grounding } : {}) }));
      return held.length ? [{ ...concept, facts: held }] : [];
    }),
  };
}
