"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { reduce, startArticulation, confirmPayload, type ArticulationEvent, type ArticulationState, type ArticulationWork } from "@/lib/learning/articulation";
import { workEvent } from "./articulation-routes";
import { OutcomeReflection } from "./outcome-reflection";

const ROUTES: Record<ArticulationWork["type"], string> = { draft: "/api/articulation/draft", alternatives: "/api/articulation/alternatives", reinfer: "/api/articulation/level" };

/** Carries out the engine's work through its route and answers with the event. */
async function perform(work: ArticulationWork): Promise<ArticulationEvent> {
  const res = await fetch(ROUTES[work.type], { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(work.input) }).catch(() => null);
  return workEvent(work, res?.ok ? await res.json().catch(() => null) : null);
}

/**
 * Goal-first on Learner Home (#257): under the import bar, the hero carries on
 * as "No video yet? Finish the sentence: I want to be able to ___". Enter puts
 * the Outcome Reflection in a card underneath; Open this outcome creates the
 * outcome with its parts and lands on the workspace's First Move.
 */
export function GoalSentence({ focus = false }: { focus?: boolean }) {
  const router = useRouter();
  const reduceMotion = useReducedMotion();
  const inputRef = useRef<HTMLInputElement>(null);
  const [words, setWords] = useState("");
  const [state, setState] = useState<ArticulationState | null>(null);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const latest = useRef<ArticulationState | null>(null);

  const send = useCallback((event: ArticulationEvent, from?: ArticulationState) => {
    const base = from ?? latest.current;
    if (!base) return;
    const { state: next, work } = reduce(base, event);
    latest.current = next;
    setState(next);
    if (work) void perform(work).then((answer) => send(answer));
  }, []);

  useEffect(() => {
    if (!focus) return;
    inputRef.current?.focus();
    inputRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [focus]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const typed = words.trim();
    if (typed.length < 3) return;
    // Seconds to confirm count from the first Enter.
    send({ type: "goal-typed", words: typed }, latest.current ?? startArticulation({ at: Date.now(), startingPoint: "new" }));
    inputRef.current?.blur();
  };

  const open = async () => {
    if (!state || opening) return;
    setOpening(true);
    setError(null);
    const res = await fetch("/api/outcomes", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(confirmPayload(state)) }).catch(() => null);
    const body = (await res?.json().catch(() => null)) as { outcomeId?: string; error?: string } | null;
    if (!res?.ok || !body?.outcomeId) {
      setOpening(false);
      return setError(body?.error ?? "Something went sideways on our side. Try again in a moment.");
    }
    router.push(`/o/${body.outcomeId}`);
  };

  const changed = state !== null && words.trim() !== state.headline;

  return (
    <section id="finish-the-sentence" aria-labelledby="finish-heading" className="mt-6 scroll-mt-24">
      <form onSubmit={submit}>
        <p id="finish-heading" className="display text-lead leading-relaxed text-ink-soft">
          No video yet? Finish the sentence: <span className="text-ink">I want to be able to</span>{" "}
          <label htmlFor="goal-words" className="sr-only">
            I want to be able to
          </label>
          <input
            id="goal-words"
            ref={inputRef}
            value={words}
            onChange={(e) => setWords(e.target.value)}
            maxLength={200}
            enterKeyHint="go"
            autoComplete="off"
            placeholder="___"
            className="w-full max-w-md border-b-2 border-dashed border-ink-faint bg-transparent text-ink outline-none placeholder:text-ink-faint/70 focus:border-living sm:w-80"
          />
        </p>
        {words.trim().length >= 3 && (state === null || changed) && (
          <p className="mt-1 text-caption text-ink-faint">Press Enter{changed ? " to redraft for your new words" : ""}.</p>
        )}
      </form>
      <AnimatePresence initial={false}>
        {state && (
          <motion.div
            key="reflection"
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mt-4"
          >
            <OutcomeReflection state={state} send={send} onOpen={open} onEditWords={() => inputRef.current?.focus()} opening={opening} error={error} />
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
