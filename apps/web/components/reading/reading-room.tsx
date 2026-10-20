"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useObject } from "@ai-sdk/react";
import { repairSegmentTimes } from "@/lib/learning/timestamps";
import { motion, useReducedMotion } from "motion/react";
import { resourceUnderstanding, type ResourceConcept, type ResourceUnderstanding } from "@/lib/learning/schemas";
import { familiaritySuggestion, type LedgerConcept } from "@/lib/learning/ledger";
import { thumbnailFor, formatLength } from "@/components/desk/format";
import { ActionBar, type BarState } from "./action-bar";
import { CalibrationPicker, isCalibrated, type PartialCalibration } from "./calibration-picker";
import { CandidatePicker, MAX_LABEL, OWN_WORDS, toOrigin } from "./candidate-picker";
import { ConceptConstellation } from "./concept-constellation";
import { friendlyStreamError } from "./copy";
import { FailurePanel } from "./failure-panel";
import { Masthead, type TrailStep } from "./masthead";
import { SegmentRibbon } from "./segment-ribbon";
import { useSmoothText } from "./use-smooth-text";
import { SectionHead } from "@/components/ui/section-head";

export type ReadingResource = {
  id: string;
  title: string;
  author: string | null;
  thumbnailUrl: string | null;
  externalId: string;
  url: string;
  durationSeconds: number | null;
  /** Present when Broadly has already read this resource. */
  understanding: ResourceUnderstanding | null;
};

type Phase = "watching" | "concepts" | "timeline" | "outcomes" | "done";

const PHASE_MESSAGE: Record<Exclude<Phase, "done">, string> = {
  watching: "Broadly is watching the video…",
  concepts: "Noticing the ideas it leans on…",
  timeline: "Laying the timeline down…",
  outcomes: "Thinking about what you could do with this…",
};

/**
 * The Reading Room: watch Broadly read a resource, then choose what you want
 * to be able to do. Results stream in through useObject; a cached read arrives
 * as one chunk (we seed it, so there's no round trip).
 */
export function ReadingRoom({ resource, ledger = [], existing }: { resource: ReadingResource; ledger?: LedgerConcept[]; existing?: React.ReactNode }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const seeded = resource.understanding;

  const [finished, setFinished] = useState(Boolean(seeded));
  const [shapeError, setShapeError] = useState(false);
  const [longWait, setLongWait] = useState(false);

  const { object, submit, error } = useObject({
    api: `/api/resources/${resource.id}/understand`,
    schema: resourceUnderstanding,
    initialValue: seeded ?? undefined,
    onFinish: ({ object: final, error: invalid }) => {
      if (final && !invalid) setFinished(true);
      else setShapeError(true);
    },
  });

  // Start reading once. The ref also survives React's dev double-invoke.
  const started = useRef(false);
  useEffect(() => {
    if (seeded || started.current) return;
    started.current = true;
    submit({});
  }, [seeded, submit]);

  const retry = useCallback(() => {
    setShapeError(false);
    setFinished(false);
    setLongWait(false);
    submit({});
  }, [submit]);

  const failed = Boolean(error) || shapeError;
  const streaming = !finished && !failed;

  const concepts = useMemo(() => object?.concepts ?? [], [object?.concepts]);
  const relations = useMemo(() => object?.relations ?? [], [object?.relations]);
  // Repair clock-digit timestamps live, so the ribbon is right even mid-stream.
  const segments = useMemo(
    () => repairSegmentTimes((object?.segments ?? []).filter((s) => s != null), resource.durationSeconds),
    [object?.segments, resource.durationSeconds],
  );
  const candidates = useMemo(() => object?.outcomeCandidates ?? [], [object?.outcomeCandidates]);

  const hasShape = Boolean(object?.oneLiner);
  const phase: Phase = finished ? "done" : candidates.length ? "outcomes" : segments.length ? "timeline" : concepts.length ? "concepts" : "watching";

  // Reassure after a while if nothing has come back.
  useEffect(() => {
    if (!streaming || phase !== "watching") {
      setLongWait(false);
      return;
    }
    const t = setTimeout(() => setLongWait(true), 22_000);
    return () => clearTimeout(t);
  }, [streaming, phase]);

  const steps = useMemo<TrailStep[]>(() => {
    const order: Phase[] = ["watching", "concepts", "timeline", "outcomes", "done"];
    const at = order.indexOf(hasShape && phase === "watching" ? "concepts" : phase);
    const mk = (key: string, label: string, idx: number): TrailStep => ({
      key,
      label,
      state: at > idx || finished ? "done" : at === idx && !failed ? "active" : "todo",
    });
    return [mk("watch", "Watching", 0), mk("ideas", "The ideas", 1), mk("shape", "The timeline", 2), mk("offers", "What you could do", 3)];
  }, [phase, hasShape, finished, failed]);

  const oneLiner = useSmoothText(object?.oneLiner ?? "", { charsPerSecond: 70 });
  const summary = useSmoothText(object?.summary ?? "", { charsPerSecond: 240 });

  const conceptLabels = useMemo(() => {
    const out: Record<string, string> = {};
    for (const c of concepts) if (c?.id && c.label) out[c.id] = c.label;
    return out;
  }, [concepts]);

  // Mid-stream the last segment end is only "so far", so don't present it as the length.
  const length = formatLength(
    resource.durationSeconds ?? (finished && segments.length ? Math.max(...segments.map((s) => (typeof s?.end === "number" ? s.end : 0))) : null),
  );

  // --- choosing an outcome ---------------------------------------------------
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [picked, setPicked] = useState<PartialCalibration>({});
  // Familiarity starts from what the ledger shows, until the learner picks their own.
  const suggestion = useMemo(
    () => (finished ? familiaritySuggestion(concepts.filter((c): c is ResourceConcept => Boolean(c?.id && c.label && c.role)), ledger) : null),
    [finished, concepts, ledger],
  );
  const cal = useMemo<PartialCalibration>(() => ({ familiarity: suggestion?.familiarity, ...picked }), [suggestion, picked]);
  const calNotes = suggestion && cal.familiarity === suggestion.familiarity ? { familiarity: suggestion.reason } : undefined;
  const [opening, setOpening] = useState(false);
  const [openError, setOpenError] = useState<string | null>(null);

  const selectedCandidate = candidates.find((c) => c?.id === selectedId);
  const label = (selectedId === OWN_WORDS ? drafts[OWN_WORDS] : selectedId ? (drafts[selectedId] ?? selectedCandidate?.label) : "")?.trim() ?? "";
  const labelOk = label.length >= 3 && label.length <= MAX_LABEL;
  const calibrated = isCalibrated(cal);
  const missingTaps = 3 - [cal.familiarity, cal.intent, cal.path].filter(Boolean).length;

  const scrollTo = useCallback(
    (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }),
    [reduce],
  );

  const open = useCallback(async () => {
    if (!labelOk || !isCalibrated(cal) || opening) return;
    setOpening(true);
    setOpenError(null);
    try {
      const res = await fetch("/api/outcomes", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          resourceId: resource.id,
          label,
          origin: selectedId === OWN_WORDS ? null : toOrigin(selectedCandidate),
          calibration: cal,
        }),
      });
      const data = (await res.json().catch(() => null)) as { outcomeId?: string; error?: string } | null;
      if (!res.ok || !data?.outcomeId) throw new Error(data?.error ?? "We couldn’t open that just now.");
      router.push(`/o/${data.outcomeId}`);
    } catch (err) {
      setOpening(false);
      setOpenError(err instanceof Error && err.message ? err.message : "We couldn’t open that just now. Nothing is lost — try again.");
    }
  }, [cal, label, labelOk, opening, resource.id, router, selectedCandidate, selectedId]);

  // --- the bar ---------------------------------------------------------------
  let bar: BarState;
  if (failed) bar = { kind: "stopped", onRetry: retry };
  else if (!finished) bar = { kind: "reading", message: PHASE_MESSAGE[phase === "done" ? "outcomes" : phase] };
  else if (openError) bar = { kind: "error", message: openError, onOpen: open };
  else if (opening) bar = { kind: "opening", message: "Setting up your map…", preview: label, onOpen: open };
  else if (!selectedId) bar = { kind: "pick", message: "Your options are ready — choose the one that feels like you.", onGo: () => scrollTo("outcomes") };
  else if (!labelOk) bar = { kind: "incomplete", message: "Give it a few words of your own.", onOpen: open, onGo: () => scrollTo("outcomes") };
  else if (!calibrated)
    bar = {
      kind: "incomplete",
      message: missingTaps === 1 ? "One more tap and you’re in." : `${missingTaps} quick taps and you’re in.`,
      preview: label,
      onOpen: open,
      onGo: () => scrollTo("calibration"),
    };
  else bar = { kind: "ready", message: "Your words, your map. Broadly will draw the plan next.", preview: label, onOpen: open };

  const mastMode = failed ? "stopped" : finished ? "done" : phase === "watching" && !hasShape ? "watching" : "reading";
  const showSections = !failed || concepts.length > 0 || segments.length > 0 || hasShape;
  const thumb = resource.thumbnailUrl ?? thumbnailFor(resource.externalId);
  const rise = reduce ? {} : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } };

  return (
    <div className="lg:grid lg:h-[calc(100dvh-3rem)] lg:overflow-hidden lg:grid-cols-[minmax(0,1fr)_25rem] xl:grid-cols-[minmax(0,1fr)_28rem]">
      <div className="min-w-0 lg:overflow-y-auto">
        <div className="mx-auto max-w-3xl space-y-10 px-4 pt-6 pb-10 sm:px-6">
          <Masthead
            title={resource.title}
            author={resource.author}
            thumbnail={thumb}
            url={resource.url}
            lengthLabel={length}
            mode={mastMode}
            steps={steps}
            longWait={longWait}
          />

          {existing}

          {showSections && (
            <section aria-label="What Broadly saw" className="max-w-2xl">
              {hasShape ? (
                <>
                  <p className="display text-[clamp(1.125rem,2vw,1.3125rem)] leading-snug font-medium text-balance">
                    <span className="display-italic">{oneLiner.text}</span>
                    {oneLiner.typing && <span className="ml-0.5 inline-block h-[0.9em] w-[2px] translate-y-[0.12em] animate-pulse bg-living" aria-hidden />}
                  </p>
                  {summary.text && <p className="mt-3 text-[0.875rem] leading-relaxed text-ink-soft">{summary.text}</p>}
                  {(object?.level || object?.style) && (
                    <p className="mt-3 flex flex-wrap items-center gap-1.5 text-[0.6875rem] text-ink-soft">
                      {object.level && <span className="rounded-md border border-rule-soft px-2 py-0.5 capitalize">{object.level}</span>}
                      {object.style && <span className="rounded-md border border-rule-soft px-2 py-0.5">{object.style}</span>}
                    </p>
                  )}
                </>
              ) : streaming ? (
                <div aria-hidden className="space-y-2.5">
                  <span className="block h-6 w-[92%] rounded-md bg-paper-deep/70 shimmer" />
                  <span className="block h-6 w-[64%] rounded-md bg-paper-deep/70 shimmer" />
                  <span className="mt-4 block h-3 w-[80%] rounded bg-paper-deep/50 shimmer" />
                </div>
              ) : null}
            </section>
          )}

          {showSections && (
            <motion.section {...rise} aria-labelledby="ideas-heading">
              <SectionHead
                id="ideas-heading"
                label="The ideas"
                title="What it’s made of"
                meta={concepts.length > 0 ? `${concepts.length}${streaming ? " so far" : ""}` : undefined}
                className="mb-3"
              />
              <ConceptConstellation concepts={concepts} relations={relations} streaming={streaming} />
            </motion.section>
          )}

          {showSections && (
            <motion.section {...rise} aria-labelledby="shape-heading">
              <SectionHead
                id="shape-heading"
                label="The timeline"
                title="How it unfolds"
                meta={segments.length > 0 ? `${segments.length} stretches` : undefined}
              />
              <SegmentRibbon segments={segments} conceptLabels={conceptLabels} knownDuration={resource.durationSeconds} streaming={streaming} />
            </motion.section>
          )}

          {failed && (
            <FailurePanel
              message={friendlyStreamError(error)}
              hasPartial={hasShape || concepts.length > 0}
              onRetry={retry}
              retrying={false}
            />
          )}

        </div>
      </div>

      <aside aria-label="Choose your outcome" className="flex min-h-0 flex-col border-t border-rule-soft lg:border-t-0 lg:border-l">
        <div className="min-h-0 flex-1 space-y-10 px-4 pt-6 pb-28 sm:px-5 lg:overflow-y-auto lg:pb-8">
          {candidates.length > 0 && (
            <section id="outcomes" aria-labelledby="outcomes-heading" className="scroll-mt-16 lg:scroll-mt-6">
              <SectionHead
                id="outcomes-heading"
                label="What you could do"
                title="Which of these would you like to be able to do?"
                lede="These are offers, not assignments. Pick one and put it in your own words — or start from scratch."
                className="mb-3"
              />
              <CandidatePicker
                candidates={candidates}
                locked={!finished}
                selectedId={selectedId}
                onSelect={setSelectedId}
                drafts={drafts}
                onDraft={(id, text) => setDrafts((d) => ({ ...d, [id]: text }))}
              />
            </section>
          )}

          {finished && candidates.length > 0 && (
            <motion.section {...rise} id="calibration" aria-labelledby="cal-heading" className="scroll-mt-16 lg:scroll-mt-6">
              <SectionHead
                id="cal-heading"
                label="Three quick taps — not a test"
                title="A little about you"
                lede={
                  <>
                    There are no right answers. It just helps Broadly be honest about which parts of this are worth <em>your</em> time.
                  </>
                }
                className="mb-5"
              />
              <CalibrationPicker value={cal} onChange={setPicked} notes={calNotes} />
            </motion.section>
          )}
          {candidates.length === 0 && streaming && (
            <section aria-labelledby="offers-waiting">
              <SectionHead id="offers-waiting" label="What you could do" title="Your options are on their way" />
              <p className="mt-1 text-[0.8125rem] leading-relaxed text-ink-soft">
                Once Broadly has watched the whole thing, it will offer a few things you could learn to do with it. You choose — and you can put it in your own
                words.
              </p>
              <div aria-hidden className="mt-5 space-y-4">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex gap-2.5">
                    <span className="mt-0.5 size-4 shrink-0 rounded-full border-[1.5px] border-rule" />
                    <div className="flex-1 space-y-2">
                      <span className="block h-3.5 w-[85%] rounded bg-paper-deep/70 shimmer" />
                      <span className="block h-2.5 w-1/2 rounded bg-paper-deep/50" />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
        <ActionBar state={bar} />
      </aside>
    </div>
  );
}
