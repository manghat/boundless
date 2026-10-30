"use client";
/**
 * PROTOTYPE (throwaway) — #221. The lesson as one in-memory log of items, walked
 * by the rules settled in #218 and #219. Every variant renders the same log; only
 * the page's movement differs. No AI, no database, no real mic.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { DETOUR, DROPPED, FACTS, ROUTE, SAMPLE_THINKING, type Opt, type RouteStop, type Teaching } from "./script";

export type Gut = "guessing" | "think-so" | "sure";
export type Verdict = "it" | "partly" | "notquite" | "edge";
/** check: the first check on a fact. fresh: another check on the same fact. own: the one own-words check. contrast: the question for a wrong idea. */
export type QRole = "check" | "fresh" | "own" | "contrast";
export type Answer = { pick: number | null; text: string; gut: Gut | null; thinking: string; dontKnow: boolean };
export type SetAside = "moved-on" | "lost" | "reported";

type Base = { id: number; stop: string };
export type Item =
  | (Base & { k: "stop-start"; n: number; of: number; detour: boolean })
  | (Base & { k: "detour-in"; from: string })
  | (Base & { k: "detour-out"; foundation: string })
  | (Base & { k: "hunch"; q: string; options: string[]; pick: number | null })
  | (Base & { k: "teach"; t: Teaching; again: boolean; reported: boolean })
  | (Base & {
      k: "q";
      role: QRole;
      q: string;
      options: Opt[];
      /** The wrong idea a contrast question is about. */
      idea: string | null;
      /** The mic opens by itself: the question came straight after a miss. */
      mic: boolean;
      answer: Answer | null;
      verdict: Verdict | null;
      reply: string | null;
      /** Under a Partly: what the reasoning missed. */
      missed: string | null;
      credited: string | null;
      set: SetAside | null;
    })
  | (Base & { k: "fix"; text: string; broke: boolean })
  | (Base & { k: "stop-done"; kept: string | null; landed: boolean })
  | (Base & { k: "end" });

export type QItem = Extract<Item, { k: "q" }>;

type FactRun = { misses: number; checks: number; teachings: number; ownUsed: boolean; lostUsed: boolean };

export type Lesson = {
  items: Item[];
  route: RouteStop[];
  dropped: string[];
  current: string;
  /** A stop that just joined the map, drawn with the growth animation once. */
  joined: string | null;
  runs: Record<string, FactRun>;
  outcome: Record<string, "landed" | "moved-on">;
  /** That's it, or Move on anyway: the verdict stays a moment, then the lesson moves on by itself. */
  advancing: null | { since: number; ms: number };
  busy: boolean;
};

const ADVANCE_MS = 2600;
const THINK_MS = 550;

let nextId = 1;
const id = () => nextId++;

const run = (s: Lesson, stop: string) => (s.runs[stop] ??= { misses: 0, checks: 0, teachings: 1, ownUsed: false, lostUsed: false });
const liveStops = (s: Lesson) => s.route.filter((r) => !s.dropped.includes(r.key));
const label = (s: Lesson, key: string) => s.route.find((r) => r.key === key)?.label ?? key;

function shuffle<T>(xs: T[], seed: number): T[] {
  const out = [...xs];
  for (let i = out.length - 1; i > 0; i--) {
    const j = (seed * 7 + i * 13) % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

function startStop(s: Lesson, key: string) {
  const stops = liveStops(s);
  const stop = stops.find((r) => r.key === key)!;
  s.current = key;
  s.items.push({ id: id(), stop: key, k: "stop-start", n: stops.indexOf(stop) + 1, of: stops.length, detour: !!stop.detour });
  const f = FACTS[key]!;
  s.items.push({ id: id(), stop: key, k: "hunch", q: f.hunch.q, options: f.hunch.options, pick: null });
}

function ask(s: Lesson, stop: string, role: Exclude<QRole, "contrast">, mic: boolean) {
  const f = FACTS[stop]!;
  const r = run(s, stop);
  if (role === "own") {
    r.ownUsed = true;
    s.items.push({ id: id(), stop, k: "q", role, q: f.ownWords, options: [], idea: null, mic, answer: null, verdict: null, reply: null, missed: null, credited: null, set: null });
    return;
  }
  const c = f.checks[r.checks % f.checks.length]!;
  r.checks++;
  s.items.push({ id: id(), stop, k: "q", role, q: c.q, options: shuffle(c.options, r.checks), idea: null, mic, answer: null, verdict: null, reply: null, missed: null, credited: null, set: null });
}

function teachAgain(s: Lesson, stop: string) {
  const f = FACTS[stop]!;
  const r = run(s, stop);
  const t = f.teachings[r.teachings % f.teachings.length]!;
  r.teachings++;
  s.items.push({ id: id(), stop, k: "teach", t, again: true, reported: false });
}

/** Three missed checks on a fact, or lost for the first time: step down, unless this already is the step down. */
function maybeDetour(s: Lesson, stop: string): boolean {
  if (stop !== DETOUR.from || s.route.some((r) => r.key === DETOUR.key)) return false;
  const at = s.route.findIndex((r) => r.key === stop);
  s.route.splice(at, 0, { key: DETOUR.key, label: DETOUR.label, role: DETOUR.role, detour: true });
  s.joined = DETOUR.key;
  s.items.push({ id: id(), stop: DETOUR.key, k: "detour-in", from: stop });
  startStop(s, DETOUR.key);
  return true;
}

function finishStop(s: Lesson) {
  const stop = s.current;
  const landed = s.outcome[stop] === "landed";
  s.items.push({ id: id(), stop, k: "stop-done", kept: landed ? FACTS[stop]!.kept : null, landed });
  const here = s.route.find((r) => r.key === stop)!;
  if (here.detour) {
    const up = DETOUR.from;
    s.current = up;
    s.items.push({ id: id(), stop: up, k: "detour-out", foundation: here.label });
    teachAgain(s, up);
    ask(s, up, "fresh", true);
    return;
  }
  const stops = liveStops(s);
  const next = stops[stops.indexOf(here) + 1];
  if (next && !s.outcome[next.key]) startStop(s, next.key);
  else s.items.push({ id: id(), stop, k: "end" });
}

function judge(q: QItem, a: Answer): Pick<QItem, "verdict" | "reply" | "missed" | "credited"> & { idea: string | null } {
  const stop = q.stop;
  const f = FACTS[stop]!;
  if (a.dontKnow) return { verdict: "edge", reply: "That's new ground, and it's where we pick up next.", missed: null, credited: null, idea: null };
  if (q.role === "own") {
    // The AI judge reads own words. Stubbed: a real attempt with "because" in it lands.
    const ok = /because|so |since/i.test(a.text) && a.text.trim().length > 20;
    return ok
      ? { verdict: "it", reply: "That's the chain: the interest stays in, so it earns too.", missed: null, credited: null, idea: null }
      : { verdict: "partly", reply: "You've got what happens, not yet why.", missed: f.partly, credited: null, idea: null };
  }
  const o = q.options[a.pick!]!;
  const wrongReason = a.thinking.trim() === SAMPLE_THINKING.wrong;
  if (o.right && wrongReason) return { verdict: "partly", reply: o.reply, missed: f.partly, credited: null, idea: null };
  if (o.right) return { verdict: "it", reply: o.reply, missed: null, credited: a.thinking.trim() ? "you worked it out per hundred before adding" : null, idea: null };
  // A wrong pick while guessing records no wrong idea.
  return { verdict: "notquite", reply: o.reply, missed: null, credited: null, idea: a.gut === "guessing" ? null : (o.idea ?? null) };
}

function answerCheck(s: Lesson, q: QItem, a: Answer) {
  const stop = q.stop;
  const r = run(s, stop);
  const j = judge(q, a);
  q.answer = a;
  q.verdict = j.verdict;
  q.reply = j.reply;
  q.missed = j.missed;
  q.credited = j.credited;
  if (j.verdict === "it") {
    s.outcome[stop] = "landed";
    s.advancing = { since: Date.now(), ms: ADVANCE_MS };
    return;
  }
  r.misses++;
  if (r.misses >= 3 && maybeDetour(s, stop)) return;
  if (j.verdict === "partly") {
    // The planner may ask for own words when the miss is about why; once per fact.
    ask(s, stop, r.ownUsed ? "fresh" : "own", true);
    return;
  }
  if (j.verdict === "notquite" && j.idea) {
    const c = FACTS[stop]!.contrasts[j.idea]!;
    s.items.push({ id: id(), stop, k: "q", role: "contrast", q: c.q, options: shuffle(c.options, r.misses), idea: j.idea, mic: true, answer: null, verdict: null, reply: null, missed: null, credited: null, set: null });
    return;
  }
  // Guessing, or "I don't know": teach again from a new angle, then check.
  teachAgain(s, stop);
  ask(s, stop, "fresh", true);
}

function answerContrast(s: Lesson, q: QItem, a: Answer) {
  const stop = q.stop;
  const c = FACTS[stop]!.contrasts[q.idea!]!;
  const broke = !!q.options[a.pick!]?.right;
  q.answer = a;
  q.reply = broke ? "That's it. You've pulled the wrong idea apart." : "Not quite. That answer still holds the wrong idea.";
  s.items.push({ id: id(), stop, k: "fix", text: c.fix, broke });
  if (!broke) teachAgain(s, stop);
  ask(s, stop, "fresh", true);
}

const START: () => Lesson = () => {
  const s: Lesson = { items: [], route: ROUTE.map((r) => ({ ...r })), dropped: [...DROPPED], current: ROUTE[0]!.key, joined: null, runs: {}, outcome: {}, advancing: null, busy: false };
  startStop(s, ROUTE[0]!.key);
  return s;
};

export function useLesson() {
  const [s, setS] = useState<Lesson>(START);
  const busy = useRef(false);

  /** Broadly takes a beat to answer, like the real calls do. */
  const act = useCallback((f: (s: Lesson) => void, wait = THINK_MS) => {
    if (busy.current) return;
    busy.current = true;
    setS((p) => ({ ...p, busy: true }));
    setTimeout(() => {
      setS((p) => {
        const n = structuredClone(p);
        n.joined = null;
        f(n);
        n.busy = false;
        return n;
      });
      busy.current = false;
    }, wait);
  }, []);

  const proceed = useCallback(() => {
    act((n) => {
      if (!n.advancing) return;
      n.advancing = null;
      finishStop(n);
    }, 0);
  }, [act]);

  useEffect(() => {
    if (!s.advancing) return;
    const t = setTimeout(proceed, s.advancing.ms);
    return () => clearTimeout(t);
  }, [s.advancing, proceed]);

  const find = (n: Lesson, itemId: number) => n.items.find((i) => i.id === itemId);

  return {
    s,
    pickHunch: (itemId: number, pick: number) =>
      act((n) => {
        const h = find(n, itemId);
        if (h?.k !== "hunch") return;
        h.pick = pick;
        const f = FACTS[h.stop]!;
        n.items.push({ id: id(), stop: h.stop, k: "teach", t: f.teachings[0]!, again: false, reported: false });
        ask(n, h.stop, "check", false);
      }),
    answer: (itemId: number, a: Answer) =>
      act((n) => {
        const q = find(n, itemId);
        if (q?.k !== "q" || q.answer) return;
        if (q.role === "contrast") answerContrast(n, q, a);
        else answerCheck(n, q, a);
      }),
    control: (itemId: number, c: "lost" | "move-on") =>
      act((n) => {
        const q = find(n, itemId);
        if (!q || (q.k !== "q" && q.k !== "hunch")) return;
        if (q.k === "q") q.set = c === "lost" ? "lost" : "moved-on";
        else q.pick = -1;
        if (c === "move-on") {
          n.outcome[q.stop] = "moved-on";
          n.advancing = { since: Date.now(), ms: ADVANCE_MS };
          return;
        }
        const r = run(n, q.stop);
        if (!r.lostUsed) {
          r.lostUsed = true;
          if (maybeDetour(n, q.stop)) return;
        }
        if (q.k === "hunch") n.items.push({ id: id(), stop: q.stop, k: "teach", t: FACTS[q.stop]!.teachings[0]!, again: false, reported: false });
        else teachAgain(n, q.stop);
        ask(n, q.stop, "fresh", true);
      }),
    /** Report a problem: nothing recorded, a fresh question on the same fact. On a teaching, just noted. */
    report: (itemId: number) =>
      act((n) => {
        const it = find(n, itemId);
        if (it?.k === "teach") it.reported = true;
        if (it?.k === "q" && !it.answer) {
          it.set = "reported";
          ask(n, it.stop, "fresh", false);
        }
      }, 200),
    proceed,
    restart: () => setS(START()),
    label: (key: string) => label(s, key),
  };
}

export type LessonApi = ReturnType<typeof useLesson>;

/** The question waiting on the learner, if any. */
export const liveItem = (s: Lesson) => {
  const last = [...s.items].reverse().find((i) => i.k === "q" || i.k === "hunch");
  if (!last || s.advancing) return null;
  if (last.k === "hunch") return last.pick === null ? last : null;
  return last.k === "q" && !last.answer && !last.set ? last : null;
};

/** The items of the stop in hand, from its start. */
export const currentStopItems = (s: Lesson) => {
  let at = s.items.length - 1;
  while (at > 0 && s.items[at]!.k !== "stop-start" && s.items[at]!.k !== "detour-out") at--;
  return s.items.slice(at);
};
