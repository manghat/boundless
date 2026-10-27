"use client";
/**
 * PROTOTYPE (throwaway). The whole teaching cycle as one small state machine,
 * shared by every variant so switching placement keeps your progress.
 * Everything lives in memory; the "judge" is a keyword mock, not an AI.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ProgressState } from "@/lib/learning/schemas";
import { voiceHub } from "./voice";
import { CHECK_CHOICE, CHECK_OPEN, GOAL_ID, MAP_NODES, STOPS, VERDICT, type Stop } from "./content";

export type Gut = "guessing" | "think-so" | "sure";
export type Verdict = "it" | "partly" | "notquite" | "edge";

/** The script of one lesson. `pos` is the item the learner is on; earlier items are history. */
export const SCRIPT = ["route", "hunch", "teach", "c1", "c2", "recap", "next"] as const;
export type ItemKind = (typeof SCRIPT)[number];

export type Check = {
  revealed: boolean;
  choice: string | null;
  text: string;
  thinking: string;
  gut: Gut | null;
  submitted: boolean;
  verdict: Verdict | null;
  /** Broadly isn't sure it read a free answer right (Confidence Signal). */
  unsure: boolean;
  held: string[];
  missing: string[];
  /** Short names of the parts that held / are missing, for the split sentence. */
  shorts: { held: string[]; missing: string[] };
  idea: string | null;
  why: string | null;
  lucky: boolean;
  confidentMiss: boolean;
  dispute: "none" | "open" | "kept" | "changed";
  disputeText: string;
  disputeReply: string | null;
  contrast: "none" | "asked" | "broke" | "held" | "cleared";
  feel: string;
  feelShared: boolean;
};

const blankCheck = (): Check => ({
  revealed: false, choice: null, text: "", thinking: "", gut: null, submitted: false, verdict: null, unsure: false,
  held: [], missing: [], shorts: { held: [], missing: [] }, idea: null, why: null, lucky: false, confidentMiss: false,
  dispute: "none", disputeText: "", disputeReply: null, contrast: "none", feel: "", feelShared: false,
});

export type Session = {
  pos: number;
  confirmed: boolean;
  dropped: string[];
  /** Stop ids in route order; the learner can reorder before confirming. */
  order: string[];
  hunch: string;
  checks: Record<"c1" | "c2", Check>;
  accepted: boolean;
};

const initial = (): Session => ({
  pos: 0, confirmed: false, dropped: [], order: STOPS.map((x) => x.id), hunch: "",
  checks: { c1: blankCheck(), c2: blankCheck() }, accepted: false,
});

const WRONG_REASON = /biggest|largest|highest|winner|max|takes? all/i;

function judge(id: "c1" | "c2", c: Check) {
  if (id === "c1") {
    const opt = CHECK_CHOICE.options.find((o) => o.id === c.choice)!;
    if (opt.id === "idk") return { verdict: "edge" as Verdict, unsure: false, held: [], missing: [], shorts: { held: [], missing: [] }, idea: null, why: CHECK_CHOICE.theEdge };
    if (opt.right) return { verdict: "it" as Verdict, unsure: false, held: [], missing: [], shorts: { held: [], missing: [] }, idea: null, why: null };
    return { verdict: "notquite" as Verdict, unsure: false, held: [], missing: [], shorts: { held: [], missing: [] }, idea: opt.idea ?? null, why: opt.why ?? null };
  }
  const heldP = CHECK_OPEN.parts.filter((p) => p.re.test(c.text));
  const missingP = CHECK_OPEN.parts.filter((p) => !p.re.test(c.text));
  const held = heldP.map((p) => p.held);
  const missing = missingP.map((p) => p.missing);
  const verdict: Verdict = held.length === CHECK_OPEN.parts.length ? "it" : held.length > 0 ? "partly" : "notquite";
  // Broadly says so when it isn't sure it read a free answer right.
  const unsure = verdict === "partly" || c.text.trim().split(/\s+/).length < 9;
  return { verdict, unsure, held, missing, shorts: { held: heldP.map((p) => p.short), missing: missingP.map((p) => p.short) }, idea: null, why: null };
}

/** Move to the next script item; arriving at a check opens it (no extra click in the flow). */
function advance(c: Session): Session {
  const pos = Math.min(c.pos + 1, SCRIPT.length - 1);
  const k = SCRIPT[pos];
  if (k === "c1" || k === "c2") return { ...c, pos, checks: { ...c.checks, [k]: { ...c.checks[k], revealed: true } } };
  return { ...c, pos };
}

/**
 * `auto` is the linear flow: feedback is shown and the next question follows by itself
 * (after a pending contrast question, if there is one). Off, every step has a Continue button.
 */
export function useSession(auto = false) {
  const [s, setS] = useState<Session>(initial);
  const autoRef = useRef(auto);
  useEffect(() => {
    autoRef.current = auto;
  });

  const patchCheck = useCallback((id: "c1" | "c2", p: Partial<Check>) => {
    setS((cur) => ({ ...cur, checks: { ...cur.checks, [id]: { ...cur.checks[id], ...p } } }));
  }, []);

  const actions = useMemo(
    () => ({
      reset: () => setS(initial()),
      confirmRoute: () => setS((c) => ({ ...c, confirmed: true, pos: Math.max(c.pos, 1) })),
      toggleDropped: (id: string) =>
        setS((c) => ({ ...c, dropped: c.dropped.includes(id) ? c.dropped.filter((d) => d !== id) : [...c.dropped, id] })),
      move: (id: string, dir: -1 | 1) =>
        setS((c) => {
          const i = c.order.indexOf(id);
          const j = i + dir;
          if (i < 0 || j < 0 || j >= c.order.length) return c;
          const order = [...c.order];
          [order[i], order[j]] = [order[j]!, order[i]!];
          return { ...c, order };
        }),
      setHunch: (hunch: string) => setS((c) => ({ ...c, hunch })),
      next: () => {
        voiceHub.commit(); // file what was said so far (the hunch box, the thinking) before moving on
        setS(advance);
      },
      appendHunch: (txt: string) => setS((c) => ({ ...c, hunch: c.hunch ? `${c.hunch.replace(/\s*$/, " ")}${txt}` : txt })),
      appendThinking: (id: "c1" | "c2", txt: string) =>
        setS((c) => ({
          ...c,
          checks: { ...c.checks, [id]: { ...c.checks[id], thinking: c.checks[id].thinking ? `${c.checks[id].thinking.replace(/\s*$/, " ")}${txt}` : txt } },
        })),
      accept: () => setS((c) => ({ ...c, accepted: true })),
      reveal: (id: "c1" | "c2") => patchCheck(id, { revealed: true }),
      patchCheck,
      submit: (id: "c1" | "c2") => {
        voiceHub.commit(); // whatever was said but not yet filed joins the thinking first
        setS((cur) => {
          const c = cur.checks[id];
          const j = judge(id, c);
          const lucky = j.verdict === "it" && c.gut === "guessing";
          const confidentMiss = j.verdict === "notquite" && c.gut === "sure";
          // A wrong idea behind any answer (even a right one) triggers one contrast question.
          const suspected = id === "c1" && (j.verdict === "notquite" ? !!j.idea : j.verdict === "it" && WRONG_REASON.test(c.thinking));
          const done: Session = {
            ...cur,
            checks: { ...cur.checks, [id]: { ...c, ...j, submitted: true, lucky, confidentMiss, contrast: suspected ? "asked" : "none" } },
          };
          // Feedback, then straight on to the next question, unless a contrast question must be answered first.
          return autoRef.current && !suspected ? advance(done) : done;
        });
      },
      answerContrast: (id: "c1" | "c2", broke: boolean) =>
        setS((cur) => {
          const done: Session = { ...cur, checks: { ...cur.checks, [id]: { ...cur.checks[id], contrast: broke ? "broke" : "held" } } };
          return autoRef.current ? advance(done) : done;
        }),
      clearSuspicion: (id: "c1" | "c2") =>
        setS((cur) => {
          const done: Session = { ...cur, checks: { ...cur.checks, [id]: { ...cur.checks[id], contrast: "cleared" } } };
          return autoRef.current ? advance(done) : done;
        }),
      /** "I think I'm right": Broadly re-reads the answer WITH the learner's argument, then changes its verdict or explains why it stays. */
      dispute: (id: "c1" | "c2", text: string) =>
        setS((cur) => {
          const c = cur.checks[id];
          const withArgument = `${c.text} ${text}`;
          const heldP = CHECK_OPEN.parts.filter((p) => p.re.test(withArgument));
          const missingP = CHECK_OPEN.parts.filter((p) => !p.re.test(withArgument));
          const verdict: Verdict = heldP.length === CHECK_OPEN.parts.length ? "it" : heldP.length > 0 ? "partly" : "notquite";
          const changed = verdict !== c.verdict;
          return {
            ...cur,
            checks: {
              ...cur.checks,
              [id]: {
                ...c,
                disputeText: text,
                dispute: changed ? "changed" : "kept",
                verdict,
                held: heldP.map((p) => p.held),
                missing: missingP.map((p) => p.missing),
                shorts: { held: heldP.map((p) => p.short), missing: missingP.map((p) => p.short) },
                unsure: false,
                disputeReply: changed
                  ? `Reading it again with what you said, I'd missed that. I'm changing my call to “${VERDICT[verdict]}” Your challenge is logged.`
                  : `I've re-read it with what you said and I'm keeping “${VERDICT[c.verdict ?? "notquite"]}” ${missingP[0]?.missing ?? "The missing step still isn't there."} Your challenge is logged either way.`,
              },
            },
          };
        }),
    }),
    [patchCheck],
  );

  // ---- derived -----------------------------------------------------------
  const kind = SCRIPT[s.pos];
  const c1 = s.checks.c1;
  const c2 = s.checks.c2;
  const c1Done = c1.submitted && (c1.contrast === "none" || c1.contrast === "broke" || c1.contrast === "held" || c1.contrast === "cleared");
  const c2Done = c2.submitted;

  const ordered: Stop[] = s.order.map((id) => STOPS.find((x) => x.id === id)!);
  const route: Stop[] = ordered.filter((st) => !s.dropped.includes(st.id));

  /** Broadly's confidence per stop rises as checks land (never from Gut Check alone). */
  const confidence = useMemo(() => {
    const out: Record<string, number> = {};
    for (const st of STOPS) out[st.id] = st.confidence;
    let bump = 0;
    if (c1Done) bump += c1.verdict === "it" ? 1 : 0;
    if (c2Done) bump += c2.verdict === "it" ? 1 : c2.verdict === "partly" ? 0.5 : 0;
    if (s.pos >= 1 && c1Done && c1.verdict !== "it") bump += 0.5; // a miss still tells Broadly where the edge is
    out.softmax = Math.min(2, STOPS[1]!.confidence + bump);
    if (s.pos >= 5) out["queries-keys"] = Math.min(2, (out["queries-keys"] ?? 0) + 0.5);
    return out;
  }, [s.pos, c1Done, c1.verdict, c2Done, c2.verdict]);

  const currentStop = s.pos >= 6 ? "queries-keys" : s.pos >= 1 ? "softmax" : null;

  // PROTOTYPE (#155): before confirming, the proposed stops are drawn as ghosts (a preview, not
  // part of the map). Edges follow the route order, so reordering redraws the path.
  const map = useMemo(() => {
    const nodes = MAP_NODES.slice().sort((x, y) => Number(y.id === GOAL_ID) - Number(x.id === GOAL_ID));
    const live = s.order.filter((id) => !s.dropped.includes(id));
    const chain = [...live, GOAL_ID];
    const edges = chain.slice(0, -1).map((from, i) => ({ from, to: chain[i + 1]!, type: "prerequisite" as const }));
    const states: Record<string, ProgressState> = { [GOAL_ID]: "not-yet" };
    for (const st of STOPS) states[st.id] = st.held;
    // Teaching never moves a Progress State by itself; only the learner accepting an offer does.
    if (s.accepted) states.softmax = "engaged";
    const ghostIds = s.confirmed ? [] : STOPS.filter((st) => st.held !== "demonstrated").map((st) => st.id);
    const badges: Record<string, string> = {};
    s.order.forEach((id, i) => (badges[id] = String(i + 1)));
    const ghostIdsAtConfirm = STOPS.filter((st) => st.held !== "demonstrated").map((st) => st.id);
    return { nodes, edges, states, ghostIds, ghostIdsAtConfirm, fadedIds: s.dropped, badges };
  }, [s.confirmed, s.dropped, s.order, s.accepted]);

  const moment = useMemo(() => teachableMoment(c1, c2), [c1, c2]);

  return { s, kind, actions, route, ordered, confidence, currentStop, map, c1Done, c2Done, moment };
}

export type SessionApi = ReturnType<typeof useSession>;

/**
 * The close of a session moves forward: one teachable moment drawn from the answers,
 * used to shape the next piece. No lists, no counts, no looking back.
 */
export type Moment = { lean: string; start: string };
function teachableMoment(c1: Check, c2: Check): Moment {
  const wrongBiggest = c1.idea === "softmax picks a winner" || WRONG_REASON.test(c1.thinking) || c1.contrast === "broke";
  if (wrongBiggest)
    return { lean: "You leaned on picking the biggest score.", start: "Queries & keys starts right there: a query is compared with every word's key, and the best match wins its share, not everything." };
  if (c1.idea === "softmax is just rescaling")
    return { lean: "You leaned on rescaling by the biggest.", start: "Queries & keys starts right there: the scores come from comparing a query with each key, and they can be negative before softmax shares them out." };
  if (c2.verdict && c2.verdict !== "it" && c2.shorts.missing.some((m) => m.includes("positive")))
    return { lean: "Negative scores didn't come up.", start: "Queries & keys starts right there: a query–key score can easily be negative, which is exactly why the softmax step matters." };
  if (c2.verdict && c2.verdict !== "it")
    return { lean: "You had weights as shares, but not that they add up to 1.", start: "Queries & keys starts right there: once every word has a share, the question is what decides each word's score." };
  return { lean: "You went straight to weights that share out a fixed amount.", start: "Queries & keys starts right there: where do the scores themselves come from?" };
}

/** One specific move from the learner's thinking, credited after any verdict. Mock: keyword spotting. */
export function creditMove(thinking: string): string | null {
  const t = thinking.trim();
  if (t.length < 4) return null;
  if (/another|different|other (case|example)|what if|if the|if they/i.test(t)) return "testing it against another case";
  if (/negative/i.test(t)) return "spotting that negative scores would be a problem";
  if (/total|divide|sum|add up|proportion/i.test(t)) return "reaching for the total, to share it out";
  if (/biggest|largest|highest|winner|max/i.test(t)) return "starting from what the biggest score does to the rest";
  if (/zero|others/i.test(t)) return "asking what happens to the smaller scores";
  return "putting your reasoning into words before you answered";
}
