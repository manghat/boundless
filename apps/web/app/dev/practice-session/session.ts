"use client";
/**
 * PROTOTYPE (throwaway). Session state for a practice session and the mock
 * judge. Judging is keyword spotting; the shape of what gets written is what
 * matters (#153.13: one evidence entry per target fact per answer).
 */
import { useCallback, useMemo, useState } from "react";
import { type Mode, type Problem, type Verdict } from "./content";

export type Gut = "guessing" | "think-so" | "sure";
export type Rung = 0 | 1 | 2 | 3;

export type Answer = {
  choice: string | null;
  text: string;
  thinking: string;
  gut: Gut | null;
  /** highest hint rung asked for; never shown as a penalty */
  rung: Rung;
  submitted: boolean;
  verdict: Verdict | null;
  held: string[];
  missing: string[];
  shorts: { held: string[]; missing: string[] };
  idea: string | null;
  why: string | null;
  unsure: boolean;
  confidentMiss: boolean;
  contrast: "none" | "asked" | "broke" | "held";
  dispute: "none" | "kept";
  disputeReply: string | null;
};

const blank = (): Answer => ({
  choice: null,
  text: "",
  thinking: "",
  gut: null,
  rung: 0,
  submitted: false,
  verdict: null,
  held: [],
  missing: [],
  shorts: { held: [], missing: [] },
  idea: null,
  why: null,
  unsure: false,
  confidentMiss: false,
  contrast: "none",
  dispute: "none",
  disputeReply: null,
});

/** The evidence entry a check writes on its fact (#153.13). Shown in the prototype's side drawer. */
export type Evidence = {
  fact: string;
  concept: string;
  outcome: string;
  mode: Mode;
  verdict: Verdict;
  gut: Gut | null;
  hintRung: Rung;
  recent: boolean;
  cameToMindUnprompted: boolean;
  misconception: string | null;
};

export function judge(p: Problem, a: Answer): Partial<Answer> {
  if (p.kind === "choice") {
    const o = p.options!.find((x) => x.id === a.choice)!;
    if (o.id === "idk") return { verdict: "edge", why: "That's new ground. Here's the piece: " + (p.hints[2] ?? "") };
    if (o.right) return { verdict: "it" };
    return {
      verdict: "notquite",
      idea: o.idea ?? null,
      why: o.why ?? "",
      confidentMiss: a.gut === "sure",
      contrast: o.idea && p.contrast ? "asked" : "none",
    };
  }
  const t = a.text.trim();
  if (/^(i )?(don'?t|do not) know|^no idea|^\?+$/i.test(t)) return { verdict: "edge", why: "That's new ground. Here's the piece: " + p.hints[2] };
  const held = p.parts!.filter((x) => x.re.test(t));
  const missing = p.parts!.filter((x) => !x.re.test(t));
  if (!missing.length) return { verdict: "it", held: held.map((x) => x.held) };
  if (held.length)
    return {
      verdict: "partly",
      held: held.map((x) => x.held),
      missing: missing.map((x) => x.missing),
      shorts: { held: held.map((x) => x.short), missing: missing.map((x) => x.short) },
      unsure: t.length < 40,
    };
  return { verdict: "notquite", missing: missing.map((x) => x.missing), confidentMiss: a.gut === "sure", unsure: t.length < 40 };
}

/** One specific move from the learner's thinking, credited after any verdict. Mock: keyword spotting. */
export function creditMove(thinking: string): string | null {
  const t = thinking.trim();
  if (t.length < 4) return null;
  if (/another|different|other (case|example)|what if|if the|if they/i.test(t)) return "testing it against another case";
  if (/negative/i.test(t)) return "spotting that negative values would be a problem";
  if (/multipl|chain|back/i.test(t)) return "following the effect link by link";
  if (/total|divide|sum|add up|proportion|share/i.test(t)) return "reaching for the total, to share it out";
  if (/cost|rent|goods|before|after/i.test(t)) return "separating which cost belongs where";
  if (/biggest|largest|highest|winner|max/i.test(t)) return "starting from what the biggest does to the rest";
  return "putting your reasoning into words before you answered";
}

export function evidenceOf(p: Problem, a: Answer): Evidence | null {
  if (!a.submitted || !a.verdict) return null;
  return {
    fact: p.short,
    concept: p.concept,
    outcome: p.outcome,
    mode: p.mode,
    verdict: a.verdict,
    gut: a.gut,
    hintRung: a.rung,
    recent: !!p.recent,
    // a recent fact, or one reached with help, never counts as "came to mind unprompted"
    cameToMindUnprompted: a.verdict === "it" && !p.recent && a.rung === 0,
    misconception: a.idea,
  };
}

/** The close: one teachable moment from the answers, aimed at the next piece. */
export function teachableMoment(problems: Problem[], answers: Record<string, Answer>): { line: string; next: { label: string; minutes: number } } {
  const rank = (p: Problem) => {
    const a = answers[p.id];
    if (!a?.verdict) return -1;
    if (a.verdict === "notquite" && a.confidentMiss) return 6;
    if (a.verdict === "notquite" && a.idea) return 5;
    if (a.verdict === "notquite") return 4;
    if (a.verdict === "edge") return 4;
    if (a.verdict === "partly") return 3;
    if (a.rung >= 2) return 2;
    return 1;
  };
  const p = [...problems].sort((x, y) => rank(y) - rank(x))[0]!;
  const a = answers[p.id]!;
  const next = p.leadsTo;
  const n = next.label;
  if (a.verdict === "notquite" && a.idea) return { line: `You leaned on “${a.idea}”. ${n} starts right there.`, next };
  if (a.verdict === "notquite" || a.verdict === "edge") return { line: `${cap(p.short)} was new ground, which is useful to know. ${n} begins with it.`, next };
  if (a.verdict === "partly") return { line: `${cap(a.shorts.held[0] ?? "Your first step")} held; ${a.shorts.missing[0] ?? "the next step"} is where we'll pick up. ${n} starts there.`, next };
  if (a.rung >= 1) return { line: `You reached ${p.short} with a little help, and the way you reasoned held up. ${n} builds on exactly that.`, next };
  return { line: `You carried ${p.short} on your own. ${n} builds straight on it.`, next };
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function useSession(problems: Problem[], auto: boolean) {
  const [pos, setPos] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  const get = useCallback((id: string) => answers[id] ?? blank(), [answers]);

  const patch = useCallback((id: string, p: Partial<Answer>) => setAnswers((m) => ({ ...m, [id]: { ...(m[id] ?? blank()), ...p } })), []);

  const current = problems[pos] ?? null;
  const a = current ? get(current.id) : null;
  const done = pos >= problems.length;

  const actions = useMemo(
    () => ({
      patch,
      appendThinking: (id: string, txt: string) => setAnswers((m) => ({ ...m, [id]: { ...(m[id] ?? blank()), thinking: ((m[id]?.thinking ?? "") + " " + txt).trim() } })),
      hint: (id: string) => setAnswers((m) => {
        const cur = m[id] ?? blank();
        return { ...m, [id]: { ...cur, rung: Math.min(3, cur.rung + 1) as Rung } };
      }),
      submit: (id: string) =>
        setAnswers((m) => {
          const cur = m[id] ?? blank();
          const p = problems.find((x) => x.id === id)!;
          return { ...m, [id]: { ...cur, submitted: true, ...judge(p, cur) } };
        }),
      answerContrast: (id: string, breaks: boolean) => patch(id, { contrast: breaks ? "broke" : "held" }),
      dispute: (id: string) => {
        const p = problems.find((x) => x.id === id)!;
        patch(id, { dispute: "kept", disputeReply: p.disputeReply ?? "I re-read it with that and I'm keeping my verdict. The missing piece is still missing." });
      },
      next: () => setPos((x) => x + 1),
      reset: () => {
        setPos(0);
        setAnswers({});
      },
    }),
    [patch, problems],
  );

  const waiting = !!a && a.submitted && a.contrast === "asked";
  const evidence = problems.map((p) => evidenceOf(p, get(p.id))).filter((x): x is Evidence => !!x);
  return { pos, problems, answers, get, current, a, done, waiting, auto, actions, evidence };
}
export type SessionApi = ReturnType<typeof useSession>;
