"use client";
/**
 * PROTOTYPE (throwaway). The whole teaching cycle as one small state machine,
 * shared by every variant so switching placement keeps your progress.
 * Everything lives in memory; the "judge" is a keyword mock, not an AI.
 */
import { useCallback, useMemo, useState } from "react";
import type { ProgressState } from "@/lib/learning/schemas";
import { CHECK_CHOICE, CHECK_OPEN, GOAL_ID, MAP_NODES, STOPS, type Stop } from "./content";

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
  held: [], missing: [], idea: null, why: null, lucky: false, confidentMiss: false,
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
    if (opt.id === "idk") return { verdict: "edge" as Verdict, unsure: false, held: [], missing: [], idea: null, why: CHECK_CHOICE.theEdge };
    if (opt.right) return { verdict: "it" as Verdict, unsure: false, held: [], missing: [], idea: null, why: null };
    return { verdict: "notquite" as Verdict, unsure: false, held: [], missing: [], idea: opt.idea ?? null, why: opt.why ?? null };
  }
  const t = `${c.text} ${c.thinking}`;
  const held = CHECK_OPEN.parts.filter((p) => p.re.test(c.text)).map((p) => p.held);
  const missing = CHECK_OPEN.parts.filter((p) => !p.re.test(c.text)).map((p) => p.missing);
  void t;
  const verdict: Verdict = held.length === CHECK_OPEN.parts.length ? "it" : held.length > 0 ? "partly" : "notquite";
  // Broadly says so when it isn't sure it read a free answer right.
  const unsure = verdict === "partly" || c.text.trim().split(/\s+/).length < 9;
  return { verdict, unsure, held, missing, idea: null, why: null };
}

export function useSession() {
  const [s, setS] = useState<Session>(initial);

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
      next: () => setS((c) => ({ ...c, pos: Math.min(c.pos + 1, SCRIPT.length - 1) })),
      accept: () => setS((c) => ({ ...c, accepted: true })),
      reveal: (id: "c1" | "c2") => patchCheck(id, { revealed: true }),
      patchCheck,
      submit: (id: "c1" | "c2") =>
        setS((cur) => {
          const c = cur.checks[id];
          const j = judge(id, c);
          const lucky = j.verdict === "it" && c.gut === "guessing";
          const confidentMiss = j.verdict === "notquite" && c.gut === "sure";
          // A wrong idea behind any answer (even a right one) triggers one contrast question.
          const suspected = id === "c1" && (j.verdict === "notquite" ? !!j.idea : j.verdict === "it" && WRONG_REASON.test(c.thinking));
          return {
            ...cur,
            checks: { ...cur.checks, [id]: { ...c, ...j, submitted: true, lucky, confidentMiss, contrast: suspected ? "asked" : "none" } },
          };
        }),
      answerContrast: (id: "c1" | "c2", broke: boolean) => patchCheck(id, { contrast: broke ? "broke" : "held" }),
      clearSuspicion: (id: "c1" | "c2") => patchCheck(id, { contrast: "cleared" }),
      /** "I think I'm right": Broadly re-reads with the learner's argument. Mock: a real argument flips Partly. */
      dispute: (id: "c1" | "c2", text: string) =>
        setS((cur) => {
          const c = cur.checks[id];
          const flips = c.verdict !== "it" && text.trim().split(/\s+/).length >= 6;
          return {
            ...cur,
            checks: {
              ...cur.checks,
              [id]: {
                ...c,
                disputeText: text,
                dispute: flips ? "changed" : "kept",
                verdict: flips ? "it" : c.verdict,
                unsure: false,
                disputeReply: flips
                  ? "Reading it again with what you said, that holds. I'd missed that you meant it that way — I've logged your challenge."
                  : "I've re-read it with what you said and I'm keeping my call: the step that's still missing is above. I've logged your challenge either way.",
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

  const evidence = useMemo(() => {
    const cameToMind: string[] = [];
    const another: string[] = [];
    const note = (txt: string, ok: boolean) => (ok ? cameToMind : another).push(txt);
    if (c1.submitted) {
      const fine = c1.verdict === "it" && !c1.lucky && c1.contrast !== "broke";
      note(c1.lucky ? "Softmax keeps the runner-ups in play — right, but you were guessing" : "Softmax keeps the runner-ups in play", fine);
    }
    if (c2.submitted) note("Softmax makes weights positive and sum to 1", c2.verdict === "it");
    return { cameToMind, another };
  }, [c1, c2]);

  return { s, kind, actions, route, ordered, confidence, currentStop, map, c1Done, c2Done, evidence };
}

export type SessionApi = ReturnType<typeof useSession>;
