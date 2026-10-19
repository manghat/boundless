"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useObject } from "@ai-sdk/react";
import { repairSegmentTimes } from "@/lib/learning/timestamps";
import { motion, useReducedMotion } from "motion/react";
import { resourceUnderstanding, type ResourceUnderstanding } from "@/lib/learning/schemas";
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
export function ReadingRoom({ resource, existing }: { resource: ReadingResource; existing?: React.ReactNode }) {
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
  const [cal, setCal] = useState<PartialCalibration>({});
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
    <>
      <div className="mx-auto max-w-5xl space-y-14 px-5 pt-8 pb-40 sm:space-y-16 sm:px-8 sm:pt-12">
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
          <section aria-label="What Broadly saw" className="max-w-3xl">
            {hasShape ? (
              <>
                <p className="display text-[clamp(1.625rem,3.4vw,2.5rem)] leading-[1.18] font-medium text-balance">
                  <span className="display-italic">{oneLiner.text}</span>
                  {oneLiner.typing && <span className="ml-0.5 inline-block h-[0.9em] w-[2px] translate-y-[0.12em] animate-pulse bg-living" aria-hidden />}
                </p>
                {summary.text && <p className="mt-5 max-w-2xl text-[1.0625rem] leading-relaxed text-ink-soft">{summary.text}</p>}
                {(object?.level || object?.style) && (
                  <p className="mt-5 flex flex-wrap items-center gap-2 text-[0.8125rem] text-ink-soft">
                    {object.level && <span className="rounded-full border border-rule px-3 py-1 capitalize">{object.level}</span>}
                    {object.style && <span className="rounded-full border border-rule px-3 py-1">{object.style}</span>}
                  </p>
                )}
              </>
            ) : streaming ? (
              <div aria-hidden className="space-y-3">
                <span className="block h-9 w-[92%] rounded-lg bg-paper-deep/70 shimmer" />
                <span className="block h-9 w-[64%] rounded-lg bg-paper-deep/70 shimmer" />
                <span className="mt-6 block h-4 w-[80%] rounded bg-paper-deep/50 shimmer" />
              </div>
            ) : null}
          </section>
        )}

        {showSections && (
          <motion.section {...rise} aria-labelledby="ideas-heading" className="rounded-[2rem] bg-paper-sunk px-4 py-7 sm:px-8 sm:py-9">
            <div className="mb-3 flex items-baseline justify-between gap-4">
              <div>
                <p className="eyebrow">The ideas</p>
                <h2 id="ideas-heading" className="display mt-1.5 text-[1.75rem] font-medium">
                  What it’s made of
                </h2>
              </div>
              {concepts.length > 0 && <span className="font-mono text-xs text-ink-faint">{concepts.length} so far</span>}
            </div>
            <ConceptConstellation concepts={concepts} relations={relations} streaming={streaming} />
          </motion.section>
        )}

        {showSections && (
          <motion.section {...rise} aria-labelledby="shape-heading" className="rounded-[2rem] bg-paper-sunk px-4 py-7 sm:px-8 sm:py-9">
            <div className="mb-2 flex items-baseline justify-between gap-4">
              <div>
                <p className="eyebrow">The timeline</p>
                <h2 id="shape-heading" className="display mt-1.5 text-[1.75rem] font-medium">
                  How it unfolds
                </h2>
              </div>
              {segments.length > 0 && <span className="font-mono text-xs text-ink-faint">{segments.length} stretches</span>}
            </div>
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

        {candidates.length > 0 && (
          <section id="outcomes" aria-labelledby="outcomes-heading" className="scroll-mt-24">
            <p className="eyebrow">What you could do</p>
            <h2 id="outcomes-heading" className="display mt-1.5 max-w-2xl text-[clamp(1.75rem,3.4vw,2.5rem)] font-medium">
              Which of these would you like to be able to do?
            </h2>
            <p className="mt-3 mb-8 max-w-xl text-[1rem] leading-relaxed text-ink-soft">
              These are offers, not assignments. Pick one and put it in your own words — or start from scratch.
            </p>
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
          <motion.section {...rise} id="calibration" aria-labelledby="cal-heading" className="scroll-mt-24">
            <p className="eyebrow">Three quick taps — not a test</p>
            <h2 id="cal-heading" className="display mt-1.5 text-[clamp(1.5rem,3vw,2.125rem)] font-medium">
              A little about you
            </h2>
            <p className="mt-3 mb-8 max-w-xl text-[1rem] leading-relaxed text-ink-soft">
              There are no right answers. It just helps Broadly be honest about which parts of this are worth <em>your</em> time.
            </p>
            <CalibrationPicker value={cal} onChange={setCal} />
          </motion.section>
        )}
      </div>

      <ActionBar state={bar} />
    </>
  );
}
