"use client";
/**
 * PROTOTYPE (throwaway) — #221. Three ways the lesson page moves:
 *   A  Pinned teaching — the teaching stays put; questions swap in place under it; a stop ends with a held moment.
 *   B  One stack — today's column, but a fact's teaching and questions hang off one spine, with motion and dividers.
 *   C  Thread and dock — the lesson reads as a thread; the live question sits in a dock at the bottom of the screen.
 *   D  B's stack, C's dock, A's stop-done moment — the combination picked after a first look.
 */
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowDownRight, ArrowUpLeft, Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { currentStopItems, liveItem, type Item, type LessonApi, type QItem } from "./engine";
import { AnsweredQuestion, AutoAdvance, Eyebrow, HunchBlock, MapPanel, QuestionBlock, QuestionInput, RouteRail, TeachingBlock, VerdictGlyph, VERDICT } from "./parts";

const ease = [0.22, 1, 0.36, 1] as const;

function Side({ api }: { api: LessonApi }) {
  return (
    <aside className="space-y-5 lg:sticky lg:top-6 lg:self-start">
      <div>
        <Eyebrow>The route</Eyebrow>
        <RouteRail s={api.s} className="mt-3" />
      </div>
      <MapPanel s={api.s} className="h-60" />
      <p className="-mt-3 text-caption text-ink-faint">Your map, keeping pace.</p>
    </aside>
  );
}

const isDetourStop = (api: LessonApi, key: string) => !!api.s.route.find((r) => r.key === key)?.detour;

function Ended({ api }: { api: LessonApi }) {
  return (
    <div className="space-y-2 rounded-[var(--radius-card)] border border-rule-soft bg-paper-raised p-5">
      <Eyebrow>Route done</Eyebrow>
      <p className="display text-lead">Next: explain the goal in your own words.</p>
      <button type="button" onClick={api.restart} className="text-small text-ink-soft underline underline-offset-2 hover:text-ink">
        Start the prototype again
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * The stop-done moment (A, D): a stop ending is held a moment before the next stop comes in. Enter skips it.
 * ---------------------------------------------------------------------------------------------- */

type StopDone = Extract<Item, { k: "stop-done" }>;

function useStopMoment(api: LessonApi) {
  const lastDone = [...api.s.items].reverse().find((i): i is StopDone => i.k === "stop-done");
  const [moment, setMoment] = useState<StopDone | null>(null);
  const seen = useRef<number | null>(lastDone?.id ?? null);
  const doneId = lastDone?.id;
  useEffect(() => {
    if (!lastDone || lastDone.id === seen.current) return;
    seen.current = lastDone.id;
    setMoment(lastDone);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doneId]);
  useEffect(() => {
    if (!moment) return;
    const t = setTimeout(() => setMoment(null), 2600);
    const k = (e: KeyboardEvent) => e.key === "Enter" && setMoment(null);
    window.addEventListener("keydown", k);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", k);
    };
  }, [moment]);
  return moment;
}

function StopMomentCard({ api, moment, end, className }: { api: LessonApi; moment: StopDone; end: boolean; className?: string }) {
  const reduced = useReducedMotion() ?? false;
  const stepDown = isDetourStop(api, moment.stop);
  return (
    <motion.section
      initial={{ opacity: 0, scale: reduced ? 1 : 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, y: reduced ? 0 : -24 }}
      transition={{ duration: 0.4, ease }}
      className={cn("grid min-h-[50vh] place-items-center", className)}
      role="status"
    >
      <div className="max-w-md text-center">
        <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.1, type: "spring", stiffness: 260, damping: 18 }} className={cn("mx-auto grid size-12 place-items-center rounded-full", moment.landed ? "bg-living text-paper" : "border border-rule text-ink-soft")}>
          <Check className="size-6" aria-hidden />
        </motion.span>
        <p className="eyebrow mt-4">{stepDown ? "Step down done" : "Stop done"}</p>
        <p className="display mt-1 text-display">{api.label(moment.stop)}</p>
        {moment.kept ? <p className="mt-2 text-ui text-ink-soft">Fact kept: {moment.kept}</p> : <p className="mt-2 text-ui text-ink-soft">You moved on. It&apos;ll come back in practice.</p>}
        {!end && (
          <p className="mt-6 text-small text-ink-faint">
            {stepDown ? `Back up to ${api.label(api.s.current)}…` : `Next: ${api.label(api.s.current)}…`} <span className="font-mono">↵</span>
          </p>
        )}
      </div>
    </motion.section>
  );
}

/* ------------------------------------------------------------------------------------------------
 * A · Pinned teaching
 * ---------------------------------------------------------------------------------------------- */

export function VariantA({ api }: { api: LessonApi }) {
  const { s } = api;
  const reduced = useReducedMotion() ?? false;
  const items = currentStopItems(s);
  const live = liveItem(s);
  const detour = isDetourStop(api, s.current);

  const moment = useStopMoment(api);

  const head = items.find((i) => i.k === "stop-start" || i.k === "detour-out");
  const stepIn = [...s.items].reverse().find((i) => i.k === "detour-in" && i.stop === s.current) as Extract<Item, { k: "detour-in" }> | undefined;
  const hunch = items.find((i) => i.k === "hunch") as Extract<Item, { k: "hunch" }> | undefined;
  const teach = [...items].reverse().find((i) => i.k === "teach") as Extract<Item, { k: "teach" }> | undefined;
  const earlier = items.filter((i): i is Extract<Item, { k: "teach" }> => i.k === "teach" && i !== teach);
  const qs = items.filter((i): i is QItem => i.k === "q");
  const lastQ = qs.at(-1);
  // The slot shows the question in hand. Above it, the feedback it came out of, so the swap reads as one thread.
  const slotQ = lastQ && (live === lastQ || (lastQ.verdict && s.advancing)) ? lastQ : null;
  const before = slotQ ? qs[qs.indexOf(slotQ) - 1] : undefined;
  const fixBefore = slotQ ? items.slice(0, items.indexOf(slotQ)).reverse().find((i) => i.k === "fix" || i.k === "q") : undefined;
  const trail = qs.filter((q) => q !== slotQ && !(slotQ?.mic && q === before));
  const end = s.items.at(-1)?.k === "end";

  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,44rem)]">
      <Side api={api} />
      <main className="relative min-h-[70vh]">
        <AnimatePresence mode="wait" initial={false}>
          {moment ? (
            <StopMomentCard key={`moment-${moment.id}`} api={api} moment={moment} end={end} />
          ) : end ? (
            <Ended key="end" api={api} />
          ) : (
            <motion.div
              key={`stop-${head?.id}`}
              initial={{ opacity: 0, y: reduced ? 0 : detour ? 48 : head?.k === "detour-out" ? -48 : 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease }}
              className={cn("space-y-6", detour && "border-l-2 border-dusk/40 pl-6 sm:ml-6")}
            >
              {/* The stop's header: where you are on the route, and which way you moved to get here. */}
              <header>
                {detour && stepIn && (
                  <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-dusk-wash px-2.5 py-0.5 text-small text-dusk">
                    <ArrowDownRight className="size-3.5" aria-hidden /> Stepping down from {api.label(stepIn.from)}
                  </p>
                )}
                {head?.k === "detour-out" && (
                  <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-living-wash px-2.5 py-0.5 text-small text-living">
                    <ArrowUpLeft className="size-3.5" aria-hidden /> Back up, with {head.foundation} under you
                  </p>
                )}
                <Eyebrow>{head?.k === "stop-start" ? `${detour ? "Step down" : `Stop ${head.n} of ${head.of}`}` : "Back on the route"}</Eyebrow>
                <h2 className="display mt-1 text-display-lg">{api.label(s.current)}</h2>
              </header>

              {/* The pinned card: the hunch until the teaching arrives, then the teaching, swapped in place on another go. */}
              <div className="sticky top-3 z-10 rounded-[var(--radius-card)] border border-rule-soft bg-paper-raised/95 p-5 shadow-sm backdrop-blur">
                <AnimatePresence mode="wait" initial={false}>
                  {teach ? (
                    <motion.div key={teach.id} initial={{ opacity: 0, x: reduced ? 0 : 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: reduced ? 0 : -16 }} transition={{ duration: 0.35, ease }}>
                      {hunch && hunch.pick !== null && hunch.pick >= 0 && <p className="mb-2 text-caption text-ink-faint">You guessed {hunch.options[hunch.pick]}.</p>}
                      <TeachingBlock item={teach} api={api} size={slotQ ? "compact" : "full"} />
                      {earlier.length > 0 && (
                        <details className="mt-3 text-small text-ink-soft">
                          <summary className="cursor-pointer text-ink-faint">Earlier {earlier.length > 1 ? "takes" : "take"}</summary>
                          {earlier.map((e) => (
                            <p key={e.id} className="mt-1">
                              {e.t.because}
                            </p>
                          ))}
                        </details>
                      )}
                    </motion.div>
                  ) : (
                    hunch && (
                      <motion.div key={`h-${hunch.id}`} exit={{ opacity: 0 }}>
                        <HunchBlock item={hunch} api={api} live={live === hunch} />
                      </motion.div>
                    )
                  )}
                </AnimatePresence>
              </div>

              {/* What's gone before on this fact, folded to one line each. */}
              {trail.length > 0 && (
                <ol className="space-y-1">
                  {trail.map((q) => (
                    <li key={q.id} className="flex items-center gap-2 text-small text-ink-soft">
                      {q.verdict ? <VerdictGlyph v={q.verdict} className="size-4" /> : <span className="size-4 text-center text-ink-faint">·</span>}
                      <span className="eyebrow">{q.role === "contrast" ? "Try this one" : q.role === "own" ? "Own words" : "Check"}</span>
                      <span className="truncate">{q.verdict ? VERDICT[q.verdict] : q.set ? "set aside" : q.role === "contrast" ? (q.options[q.answer?.pick ?? -1]?.right ? "pulled apart" : "still held") : "answered"}</span>
                      {q.answer?.pick != null && <span className="truncate text-ink-faint">· you picked {q.options[q.answer.pick]?.text}</span>}
                    </li>
                  ))}
                </ol>
              )}

              {/* The question slot: one question at a time, swapped in place. */}
              <AnimatePresence mode="wait" initial={false}>
                {slotQ && (
                  <motion.section
                    key={slotQ.id}
                    initial={{ opacity: 0, y: reduced ? 0 : 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: reduced ? 0 : -10 }}
                    transition={{ duration: 0.35, ease }}
                    className="space-y-4"
                  >
                    {before && slotQ.mic && (
                      <div className="rounded-[var(--radius-control)] bg-paper-sunk px-4 py-3">
                        {before.verdict && (
                          <p className="flex items-center gap-2 text-ui font-medium">
                            <VerdictGlyph v={before.verdict} className="size-4" /> {VERDICT[before.verdict]}
                          </p>
                        )}
                        {before.reply && <p className="mt-1 text-ui leading-relaxed">{before.reply}</p>}
                        {before.missed && <p className="mt-1 text-ui text-ink-soft">{before.missed}</p>}
                        {fixBefore?.k === "fix" && <p className="mt-2 text-ui leading-relaxed">{fixBefore.text}</p>}
                      </div>
                    )}
                    <div>
                      <Eyebrow>{slotQ.role === "contrast" ? "Try this one" : slotQ.role === "own" ? "Check · in your own words" : "Check"}</Eyebrow>
                      <p className="display mt-1 text-lead">{slotQ.q}</p>
                      <div className="mt-3">{live === slotQ ? <QuestionInput key={slotQ.id} item={slotQ} api={api} /> : <AnsweredQuestion item={slotQ} />}</div>
                    </div>
                    <AutoAdvance s={s} api={api} label={slotQ.set === "moved-on" ? "Moving on" : "Next stop"} />
                  </motion.section>
                )}
              </AnimatePresence>
              {/* Moving on from a hunch with no check yet. */}
              {!slotQ && s.advancing && <AutoAdvance s={s} api={api} />}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

/* ------------------------------------------------------------------------------------------------
 * B · One stack, one spine per fact
 * ---------------------------------------------------------------------------------------------- */

type Segment = { key: number; head: Item; items: Item[]; detour: boolean };

function segments(api: LessonApi): Segment[] {
  const out: Segment[] = [];
  for (const it of api.s.items) {
    if (it.k === "stop-start" || it.k === "detour-out") out.push({ key: it.id, head: it, items: [], detour: isDetourStop(api, it.stop) });
    else out.at(-1)?.items.push(it);
  }
  return out;
}

export function VariantB({ api }: { api: LessonApi }) {
  const { s } = api;
  const reduced = useReducedMotion() ?? false;
  const live = liveItem(s);
  const segs = segments(api);
  const newest = useRef<HTMLDivElement | null>(null);
  const count = s.items.length;
  useEffect(() => {
    newest.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
  }, [count, reduced]);
  const lastId = s.items.at(-1)?.id;

  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,44rem)]">
      <Side api={api} />
      <main className="space-y-2 pb-[40vh]">
        {segs.map((seg, si) => {
          const current = si === segs.length - 1;
          return (
            <section key={seg.key} className={cn("relative", seg.detour && "ml-8 rounded-r-[var(--radius-card)] bg-dusk-wash/40 py-3 pr-4")}>
              {seg.detour && <span aria-hidden className="absolute -left-8 top-0 h-6 w-8 rounded-bl-xl border-b-2 border-l-2 border-dusk/40" />}
              <SegHead seg={seg} api={api} />
              <ol className={cn("relative mt-4 space-y-6 border-l-2 pl-6", seg.detour ? "border-dusk/40" : "border-rule", !current && "opacity-70")}>
                {seg.items.map((it) => (
                  <motion.li
                    key={it.id}
                    ref={it.id === lastId ? (el) => void (newest.current = el as HTMLDivElement | null) : undefined}
                    initial={{ opacity: 0, y: reduced ? 0 : 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease }}
                    className={cn("relative", it.k === "stop-done" && "-ml-[25px] pl-0", it.k === "detour-in" && "-ml-[25px]")}
                  >
                    {it.k !== "stop-done" && it.k !== "detour-in" && it.k !== "end" && <span aria-hidden className={cn("absolute -left-[31px] top-1.5 size-2.5 rounded-full border-2 bg-paper", it === live ? "border-living" : "border-rule")} />}
                    <StackItem it={it} api={api} live={it === live} />
                    {it.k === "q" && it.verdict && s.advancing && it.id === lastQId(s.items) && (
                      <div className="mt-3">
                        <AutoAdvance s={s} api={api} label="Next stop" />
                      </div>
                    )}
                  </motion.li>
                ))}
              </ol>
            </section>
          );
        })}
      </main>
    </div>
  );
}

const lastQId = (items: Item[]) => [...items].reverse().find((i) => i.k === "q")?.id;

function SegHead({ seg, api }: { seg: Segment; api: LessonApi }) {
  const h = seg.head;
  if (h.k === "detour-out")
    return (
      <div className="flex items-center gap-3 pt-6">
        <ArrowUpLeft className="size-4 text-living" aria-hidden />
        <p className="text-ui text-ink-soft">
          Back up to <span className="font-medium text-ink">{api.label(h.stop)}</span>, with {h.foundation} under you now.
        </p>
      </div>
    );
  if (h.k !== "stop-start") return null;
  return (
    <div className="pt-6">
      <Eyebrow>{h.detour ? "Step down" : `Stop ${h.n} of ${h.of}`}</Eyebrow>
      <h2 className="display mt-1 text-display-lg">{api.label(h.stop)}</h2>
    </div>
  );
}

function StackItem({ it, api, live }: { it: Item; api: LessonApi; live: boolean }) {
  switch (it.k) {
    case "hunch":
      return <HunchBlock item={it} api={api} live={live} />;
    case "teach":
      return <TeachingBlock item={it} api={api} />;
    case "q":
      return (
        <div>
          {it.mic && live && <p className="mb-2 text-caption text-ink-faint">Straight on, with the mic open.</p>}
          <QuestionBlock item={it} api={api} live={live} />
        </div>
      );
    case "fix":
      return (
        <div className="rounded-[var(--radius-control)] bg-paper-sunk px-4 py-3">
          <Eyebrow>{it.broke ? "You pulled it apart" : "Here's the catch"}</Eyebrow>
          <p className="mt-1 text-ui leading-relaxed">{it.text}</p>
        </div>
      );
    case "detour-in":
      return (
        <div className="flex items-center gap-3 py-2">
          <ArrowDownRight className="size-4 text-dusk" aria-hidden />
          <p className="text-ui text-ink-soft">
            Let&apos;s step down first: <span className="font-medium text-ink">{api.label(it.stop)}</span> sits underneath {api.label(it.from)}. Then we&apos;ll come back up.
          </p>
        </div>
      );
    case "stop-done":
      return (
        <div className="flex items-center gap-3 py-3">
          <span className={cn("grid size-6 shrink-0 place-items-center rounded-full", it.landed ? "bg-living text-paper" : "border border-rule text-ink-soft")}>
            <Check className="size-3.5" aria-hidden />
          </span>
          <motion.span aria-hidden initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 0.6, ease }} className="h-px flex-1 origin-left bg-living/50" />
          <p className="max-w-[60%] text-small text-ink-soft">
            <span className="font-medium text-ink">{api.s.route.find((r) => r.key === it.stop)?.detour ? "Step down done." : "Stop done."}</span> {it.kept ? `Fact kept: ${it.kept}` : "Moved on; it'll come back in practice."}
          </p>
        </div>
      );
    case "end":
      return <Ended api={api} />;
    default:
      return null;
  }
}

/* ------------------------------------------------------------------------------------------------
 * C · Thread and dock
 * ---------------------------------------------------------------------------------------------- */

export function VariantC({ api }: { api: LessonApi }) {
  const { s } = api;
  const reduced = useReducedMotion() ?? false;
  const live = liveItem(s);
  const segs = segments(api);
  const bottom = useRef<HTMLDivElement | null>(null);
  const count = s.items.length;
  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "end" });
  }, [count, reduced, live?.id]);
  const lastQ = [...s.items].reverse().find((i): i is QItem => i.k === "q");
  const docked = live?.k === "q" ? live : null;

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,44rem)_19rem]">
      <main>
        {segs.map((seg) => (
          <section key={seg.key} className={cn(seg.detour && "border-l-2 border-dusk/40 pl-5")}>
            <div className="sticky top-0 z-10 -mx-2 bg-paper/95 px-2 py-2 backdrop-blur">
              {seg.head.k === "stop-start" ? (
                <p className="text-small">
                  <span className="eyebrow mr-2">{seg.detour ? "Step down" : `Stop ${seg.head.n} of ${seg.head.of}`}</span>
                  <span className="font-medium">{api.label(seg.head.stop)}</span>
                </p>
              ) : (
                <p className="text-small">
                  <span className="eyebrow mr-2">Back up</span>
                  <span className="font-medium">{api.label(seg.head.stop)}</span>
                </p>
              )}
            </div>
            <div className="mt-2 space-y-5">
              {seg.items.map((it) => (
                <motion.div key={it.id} initial={{ opacity: 0, y: reduced ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease }}>
                  <ThreadItem it={it} api={api} live={it === live} docked={it === docked} />
                </motion.div>
              ))}
              {lastQ?.verdict && s.advancing && seg === segs.at(-1) && <AutoAdvance s={s} api={api} label="Next stop" />}
            </div>
          </section>
        ))}
        {/* Room for the dock, so the newest line always sits just above it. */}
        <div ref={bottom} className={docked ? "h-[32rem]" : "h-24"} />
      </main>
      <aside className="hidden space-y-5 lg:sticky lg:top-6 lg:block lg:self-start">
        <MapPanel s={s} className="h-72" />
        <RouteRail s={s} />
      </aside>

      {/* The dock: the question in hand, always in the same place at the bottom of the screen. */}
      <AnimatePresence>
        {docked && (
          <motion.div
            key={docked.id}
            initial={{ y: reduced ? 0 : 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: reduced ? 0 : 40, opacity: 0 }}
            transition={{ duration: 0.35, ease }}
            className="pointer-events-none fixed inset-x-0 bottom-14 z-30"
          >
            <div className="mx-auto grid max-w-[88rem] gap-8 px-5 sm:px-8 lg:grid-cols-[minmax(0,44rem)_19rem]">
            <div className="pointer-events-auto max-h-[62vh] overflow-y-auto rounded-[var(--radius-card)] border border-rule bg-paper-raised p-5 shadow-[0_12px_40px_-12px_rgb(0_0_0/0.35)]">
              <Eyebrow>{docked.role === "contrast" ? "Try this one" : docked.role === "own" ? "Check · in your own words" : "Check"}</Eyebrow>
              <p className="display mt-1 text-lead">{docked.q}</p>
              <div className="mt-3">
                <QuestionInput key={docked.id} item={docked} api={api} />
              </div>
            </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Broadly's lines run down the left; the learner's answers sit on the right. */
function ThreadItem({ it, api, live, docked }: { it: Item; api: LessonApi; live: boolean; docked: boolean }) {
  const mine = (children: React.ReactNode) => <div className="ml-auto w-fit max-w-[80%] rounded-[var(--radius-card)] rounded-br-sm bg-paper-sunk px-4 py-2.5 text-ui">{children}</div>;
  switch (it.k) {
    case "hunch":
      return (
        <div className="space-y-3">
          <HunchBlock item={it} api={api} live={live} />
          {it.pick !== null && it.pick >= 0 && mine(it.options[it.pick])}
        </div>
      );
    case "teach":
      return <TeachingBlock item={it} api={api} />;
    case "q": {
      if (docked) return <p className="text-small italic text-ink-faint">{it.mic ? "Straight on, with the mic open. The question's below." : "The question's below."}</p>;
      const a = it.answer;
      const picked = a?.pick != null ? it.options[a.pick]?.text : a?.text;
      return (
        <div className="space-y-3">
          <div>
            <Eyebrow>{it.role === "contrast" ? "Try this one" : it.role === "own" ? "Check · in your own words" : "Check"}</Eyebrow>
            <p className="mt-1 text-ui">{it.q}</p>
          </div>
          {a &&
            mine(
              <>
                {a.dontKnow ? "I don't know." : picked}
                {a.thinking && <span className="mt-1 block text-small italic text-ink-soft">“{a.thinking}”</span>}
                {a.gut && <span className="mt-1 block font-mono text-caption text-ink-faint">{a.gut.replace("-", " ")}</span>}
              </>,
            )}
          {it.set && mine(<span className="text-ink-soft">{it.set === "moved-on" ? "Move on anyway" : it.set === "lost" ? "I'm lost" : "Reported a problem"}</span>)}
          {(it.verdict || it.reply) && (
            <div className="space-y-1">
              {it.verdict && (
                <p className="flex items-center gap-2">
                  <VerdictGlyph v={it.verdict} />
                  <span className="display text-display">{VERDICT[it.verdict]}</span>
                </p>
              )}
              {it.reply && <p className="text-ui leading-relaxed">{it.reply}</p>}
              {it.missed && <p className="text-ui text-ink-soft">{it.missed}</p>}
              {it.credited && <p className="text-small text-ink-soft">One move worth keeping: {it.credited}.</p>}
            </div>
          )}
        </div>
      );
    }
    case "fix":
      return <p className="text-ui leading-relaxed">{it.text}</p>;
    case "detour-in":
      return (
        <p className="mx-auto flex w-fit items-center gap-2 rounded-full bg-dusk-wash px-3 py-1 text-small text-dusk">
          <ArrowDownRight className="size-3.5" aria-hidden /> Stepping down to {api.label(it.stop)}, under {api.label(it.from)}
        </p>
      );
    case "stop-done":
      return (
        <p className={cn("mx-auto flex w-fit items-center gap-2 rounded-full px-3 py-1 text-small", it.landed ? "bg-living-wash text-living" : "bg-paper-sunk text-ink-soft")}>
          <Check className="size-3.5" aria-hidden /> {api.label(it.stop)} done{it.kept ? ` · ${it.kept}` : " · moved on"}
        </p>
      );
    case "end":
      return <Ended api={api} />;
    default:
      return null;
  }
}

/* ------------------------------------------------------------------------------------------------
 * D · B's stack, C's question dock, A's stop-done moment
 * ---------------------------------------------------------------------------------------------- */

export function VariantD({ api }: { api: LessonApi }) {
  const { s } = api;
  const reduced = useReducedMotion() ?? false;
  const live = liveItem(s);
  const segs = segments(api);
  const moment = useStopMoment(api);
  const end = s.items.at(-1)?.k === "end";
  const docked = live?.k === "q" && !moment ? live : null;
  const bottom = useRef<HTMLDivElement | null>(null);
  const count = s.items.length;
  // The newest line sits just above the dock. After a stop-done moment, the new stop scrolls in.
  useEffect(() => {
    if (moment) return;
    bottom.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "end" });
  }, [count, reduced, live?.id, moment]);
  const lastId = lastQId(s.items);

  return (
    <div className="grid gap-8 lg:grid-cols-[17rem_minmax(0,44rem)]">
      <Side api={api} />
      <main className="relative">
        {segs.map((seg, si) => {
          const current = si === segs.length - 1;
          // Held back while the stop-done moment shows, so the next stop arrives after it.
          if (moment && current && seg.key > moment.id) return null;
          return (
            <section key={seg.key} className={cn("relative", seg.detour && "ml-8 rounded-r-[var(--radius-card)] bg-dusk-wash/40 py-3 pr-4")}>
              {seg.detour && <span aria-hidden className="absolute -left-8 top-0 h-6 w-8 rounded-bl-xl border-b-2 border-l-2 border-dusk/40" />}
              <motion.div initial={{ opacity: 0, y: reduced ? 0 : seg.detour ? 32 : 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
                <SegHead seg={seg} api={api} />
              </motion.div>
              <ol className={cn("relative mt-4 space-y-6 border-l-2 pl-6", seg.detour ? "border-dusk/40" : "border-rule", !current && "opacity-70")}>
                {seg.items.map((it) => (
                  <motion.li
                    key={it.id}
                    initial={{ opacity: 0, y: reduced ? 0 : 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease }}
                    className={cn("relative", (it.k === "stop-done" || it.k === "detour-in") && "-ml-[25px]")}
                  >
                    {it.k !== "stop-done" && it.k !== "detour-in" && it.k !== "end" && <span aria-hidden className={cn("absolute -left-[31px] top-1.5 size-2.5 rounded-full border-2 bg-paper", it === live ? "border-living" : "border-rule")} />}
                    {it.k === "q" && it === docked ? (
                      <div>
                        <Eyebrow>{it.role === "contrast" ? "Try this one" : it.role === "own" ? "Check · in your own words" : "Check"}</Eyebrow>
                        <p className="mt-1 text-small italic text-ink-faint">{it.mic ? "Straight on, with the mic open. The question's below." : "The question's below."}</p>
                      </div>
                    ) : (
                      <StackItem it={it} api={api} live={it === live && it.k !== "q"} />
                    )}
                    {it.k === "q" && it.verdict && s.advancing && it.id === lastId && (
                      <div className="mt-3">
                        <AutoAdvance s={s} api={api} label="Next stop" />
                      </div>
                    )}
                  </motion.li>
                ))}
              </ol>
            </section>
          );
        })}
        <div ref={bottom} className={docked ? "h-[32rem]" : "h-24"} />

        {/* A's stop-done moment, held over the stack. */}
        <AnimatePresence>
          {moment && (
            <motion.div key={moment.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="fixed inset-0 z-40 bg-paper/85 backdrop-blur-sm">
              <div className="mx-auto grid h-full max-w-[88rem] gap-8 px-5 sm:px-8 lg:grid-cols-[17rem_minmax(0,44rem)]">
                <div className="hidden lg:block" />
                <StopMomentCard api={api} moment={moment} end={end} className="h-full" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* C's dock: the question in hand, always in the same place at the bottom of the screen. */}
      <AnimatePresence>
        {docked && (
          <motion.div
            key={docked.id}
            initial={{ y: reduced ? 0 : 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: reduced ? 0 : 40, opacity: 0 }}
            transition={{ duration: 0.35, ease }}
            className="pointer-events-none fixed inset-x-0 bottom-14 z-30"
          >
            <div className="mx-auto grid max-w-[88rem] gap-8 px-5 sm:px-8 lg:grid-cols-[17rem_minmax(0,44rem)]">
              <div className="hidden lg:block" />
              <div className="pointer-events-auto max-h-[62vh] overflow-y-auto rounded-[var(--radius-card)] border border-rule bg-paper-raised p-5 shadow-[0_12px_40px_-12px_rgb(0_0_0/0.35)]">
                <Eyebrow>{docked.role === "contrast" ? "Try this one" : docked.role === "own" ? "Check · in your own words" : "Check"}</Eyebrow>
                <p className="display mt-1 text-lead">{docked.q}</p>
                <div className="mt-3">
                  <QuestionInput key={docked.id} item={docked} api={api} />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
