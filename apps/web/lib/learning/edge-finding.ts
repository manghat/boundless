/**
 * Edge Finding: a short, skippable run of diagnostic questions that locates
 * where the learner's understanding of each part of a goal ends, so the
 * Route starts at that edge. Its output is a starting point, never a result.
 *
 * Pure. The plan (parts, each with a foundation and a harder question) comes
 * from one model call; the asking is decided here. Each part gets its
 * foundation question; the harder one only follows a right answer. At most
 * EDGE_QUESTION_CAP questions, "I don't know" always offered, skippable at
 * any point. The Untangle engine drives it (see ./untangle.ts).
 */
import type { z } from "zod";
import { optionSetFaults, shuffleOptions, type OptionFault } from "./options";
import type { edgeAnswer, edgeFinding, EdgePart, EdgeQuestion, MapConfidence, PlannedEdgePart, PlannedEdgeQuestion, RouteFact, RouteStop, Verdict } from "./schemas";

export const EDGE_QUESTION_CAP = 8;
const PART_CAP = 4;

/** One answer. `choice` null is "I don't know". */
export type EdgeAnswer = z.infer<typeof edgeAnswer>;

export type EdgeFinding = z.infer<typeof edgeFinding>;

export type PartLocation = {
  key: string;
  label: string;
  /** "holds": every question asked was answered right; "edge": the learner's edge is in this part; null: not located. */
  located: "holds" | "edge" | null;
  confidence: MapConfidence;
};

/**
 * The overall word, one of the same three (GLOSSARY: Confidence Signal):
 * charted when every part is charted, sketched when at least half the parts
 * are located, else foggy.
 */
export type OverallConfidence = MapConfidence;

export function startEdgeFinding(): EdgeFinding {
  return { parts: null, answers: [], skipped: false };
}

/** What makes a planned question's option set unfair to ask: the same code check a teaching's check passes (./options.ts). */
export function edgeQuestionFaults(q: PlannedEdgeQuestion): OptionFault[] {
  return optionSetFaults({ options: q.options, right: q.answer });
}

/**
 * The model's plan as stored: each question whose option set is fair, its
 * options shuffled (the right answer following its option) and kept as text
 * with their wrong-idea tags beside them. A faulty question is dropped, and a
 * part left with none goes.
 */
export function storedEdgePlan(parts: PlannedEdgePart[], random: () => number = Math.random): EdgePart[] {
  return parts.flatMap((part) => {
    const questions = part.questions.flatMap((q): EdgeQuestion[] => {
      if (edgeQuestionFaults(q).length) return [];
      const { options, right } = shuffleOptions({ options: q.options, right: q.answer }, random);
      return [{ ...q, options: options.map((o) => o.text), wrongIdeas: options.map((o, i) => (i === right ? null : o.wrongIdea)), answer: right }];
    });
    return questions.length ? [{ ...part, questions }] : [];
  });
}

/** Keys and Fact slugs unique, right answers that exist, at most PART_CAP parts. Probe slugs are prefixed so they never meet a Route Fact's. */
export function cleanEdgePlan(parts: EdgePart[]): EdgePart[] {
  const keys = new Set<string>();
  const slugs = new Set<string>();
  const out: EdgePart[] = [];
  for (const part of parts) {
    if (keys.has(part.key) || out.length >= PART_CAP) continue;
    const questions = part.questions
      .filter((q) => Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length)
      .map((q) => ({ ...q, factSlug: q.factSlug.startsWith("edge-") ? q.factSlug : `edge-${q.factSlug}` }))
      .filter((q) => !slugs.has(q.factSlug) && (slugs.add(q.factSlug), true))
      .slice(0, 2);
    if (!questions.length) continue;
    keys.add(part.key);
    out.push({ ...part, questions });
  }
  return out;
}

function questionOf(part: EdgePart, a: EdgeAnswer): EdgeQuestion | undefined {
  return part.questions.find((q) => q.factSlug === a.factSlug);
}

const right = (q: EdgeQuestion | undefined, a: EdgeAnswer) => !!q && a.choice !== null && a.choice === q.answer;

function answersFor(edge: EdgeFinding, key: string) {
  return edge.answers.filter((a) => a.partKey === key);
}

/** The question to ask now, or null when Edge Finding is over (planned and nothing left, skipped, or at the cap). */
export function nextQuestion(edge: EdgeFinding): { part: EdgePart; question: EdgeQuestion } | null {
  if (!edge.parts || edge.skipped || edge.answers.length >= EDGE_QUESTION_CAP) return null;
  for (const part of edge.parts) {
    const answered = answersFor(edge, part.key);
    const last = answered.at(-1);
    if (last && !right(questionOf(part, last), last)) continue;
    const question = part.questions[answered.length];
    if (question) return { part, question };
  }
  return null;
}

export function edgeDone(edge: EdgeFinding): boolean {
  return edge.parts !== null && nextQuestion(edge) === null;
}

/** Record an answer to the current question. Unchanged when nothing is being asked. */
export function answerEdge(edge: EdgeFinding, choice: number | null, thinking: string): EdgeFinding {
  const next = nextQuestion(edge);
  if (!next) return edge;
  const valid = choice === null || (Number.isInteger(choice) && choice >= 0 && choice < next.question.options.length);
  if (!valid) return edge;
  const answer: EdgeAnswer = { partKey: next.part.key, factSlug: next.question.factSlug, choice, thinking: thinking.trim() };
  return { ...edge, answers: [...edge.answers, answer] };
}

/**
 * Where each part stands, with how sure Broadly is. Nothing asked: foggy. A
 * miss on the foundation question, or a single right answer: sketched. Both
 * questions right, or the edge pinned between a right foundation and a missed
 * harder question: charted.
 */
export function locateParts(edge: EdgeFinding): PartLocation[] {
  return (edge.parts ?? []).map((part) => {
    const answered = answersFor(edge, part.key);
    const base = { key: part.key, label: part.label };
    if (!answered.length) return { ...base, located: null, confidence: "foggy" };
    const rights = answered.map((a) => right(questionOf(part, a), a));
    if (rights.every(Boolean)) return { ...base, located: "holds", confidence: answered.length >= 2 ? "charted" : "sketched" };
    return { ...base, located: "edge", confidence: rights[0] ? "charted" : "sketched" };
  });
}

export function overallConfidence(parts: PartLocation[]): OverallConfidence {
  if (!parts.length) return "foggy";
  const charted = parts.filter((p) => p.confidence === "charted").length;
  if (charted === parts.length) return "charted";
  const located = parts.filter((p) => p.confidence !== "foggy").length;
  return located * 2 >= parts.length ? "sketched" : "foggy";
}

/** The parts the learner showed they hold, as Route stops carrying the Facts they were asked about. */
export function heldParts(edge: EdgeFinding): RouteStop[] {
  const holds = new Set(locateParts(edge).filter((p) => p.located === "holds").map((p) => p.key));
  return (edge.parts ?? []).filter((p) => holds.has(p.key)).map((p) => ({
    key: p.key,
    label: p.label,
    definition: p.definition,
    why: p.why,
    role: p.role,
    facts: answersFor(edge, p.key).flatMap((a) => {
      const q = questionOf(p, a);
      return q ? [probedFact(q)] : [];
    }),
  }));
}

function probedFact(q: EdgeQuestion): RouteFact {
  return { slug: q.factSlug, statement: q.fact, premises: [], hunch: q.question };
}

/** One answer as evidence: the call, the option picked (null for "I don't know"), and a wrong pick's wrong idea (null when untagged or not wrong). */
export type EdgeEvidence = { partKey: string; fact: RouteFact; verdict: Verdict; pickedOption: string | null; wrongIdea: string | null };

/** Each answer as evidence on the Fact it probed: right is "it", wrong "not quite" with its option's wrong idea, "I don't know" the edge. */
export function edgeEvidence(edge: EdgeFinding): EdgeEvidence[] {
  return edge.answers.flatMap((a) => {
    const part = edge.parts?.find((p) => p.key === a.partKey);
    const q = part && questionOf(part, a);
    if (!q) return [];
    const verdict: Verdict = a.choice === null ? "edge" : a.choice === q.answer ? "it" : "notquite";
    const pickedOption = a.choice === null ? null : (q.options[a.choice] ?? null);
    const wrongIdea = verdict === "notquite" ? q.wrongIdeas?.[a.choice!]?.trim() || null : null;
    return [{ partKey: a.partKey, fact: probedFact(q), verdict, pickedOption, wrongIdea }];
  });
}

/** What the learner's page may see: no right answer, and no wrong-idea tags, on a question not yet answered. */
export function edgeForLearner(edge: EdgeFinding): EdgeFinding {
  const asked = new Set(edge.answers.map((a) => a.factSlug));
  return {
    ...edge,
    parts:
      edge.parts?.map((p) => ({
        ...p,
        questions: p.questions.map((q) => {
          if (asked.has(q.factSlug)) return q;
          const { wrongIdeas: _hidden, ...ahead } = q;
          return { ...ahead, answer: -1 };
        }),
      })) ?? null,
  };
}
