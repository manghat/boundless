"use client";
/**
 * The Outcome Workspace: the learner's outcome, its living map, and
 * everything interpreted together. Server data arrives as props; anything
 * Broadly is still working out streams in here and merges into the same view
 * before the server has even finished saving it.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { CoachPanel } from "@/components/coach/coach-panel";
import { coveringAttachment, gapKey, withFocusedWindowsFirst } from "@/lib/learning/focus";
import { deriveNodeStates, resourceCoverage, mergeMaps } from "@/lib/learning/map";
import { offersFinder, repairQueueItems, teachingSegment, withRepairsFirst } from "@/lib/learning/repairs";
import type { Challenge, ChallengeSource, MapEdge, MapNode, ProgressState } from "@/lib/learning/schemas";
import { EvidenceSection, type ChallengeEntry, type EvidenceRow } from "./evidence-section";
import { GapsSection, type PocketEntry, type PocketGap } from "./gaps-section";
import { MapPanel } from "./map-panel";
import { NutshellHead } from "@/components/map/nutshell-head";
import { NextUp, type QueueAction, type QueueEntry } from "./next-up";
import { NodeInspector } from "./node-inspector";
import { OutcomeHero } from "./outcome-hero";
import { capabilityOf, planIsStale } from "@/lib/learning/outcome-statement";
import { PipelineStrip, type StripRun } from "./pipeline-strip";
import { PlanRunner, type RunInfo, type RunJob } from "./plan-runner";
import { ResourcesSection } from "./resources-section";
import { FIND_TO_WATCH_EVENT, requestFindToWatch } from "./find-to-watch";
import { FitPanel } from "./fit-panel";
import { FollowUpOpener, type OpeningFollowUp } from "./follow-up-opener";
import { isQueueItemDone, mapSignature, recentlyUpdated, STAGE_LABELS, stagesOf, viewOfPlan, type GapView, type QueueView } from "./derive";
import type { UntangleContinue } from "@/components/untangle/view-model";
import { untangleGap, type GapUntangle } from "@/lib/learning/gap-untangle";
import type { UntangleGap } from "@/lib/learning/untangle";
import type { AttachmentEntry, WorkspaceData } from "./types";

type PanelTab = "plan" | "gaps" | "evidence" | "sources";

function omit<T>(record: Record<string, T>, keys: string[]): Record<string, T> {
  const next = { ...record };
  for (const k of keys) delete next[k];
  return next;
}

export function Workspace({
  data,
  followUp = null,
  findToWatch = false,
  untangle = null,
  gapUntangles = {},
  hasUntangle = false,
  initialConcept = null,
}: {
  data: WorkspaceData;
  followUp?: OpeningFollowUp | null;
  /** Open on Find something to watch, as the First Move card's button does. */
  findToWatch?: boolean;
  /** The outcome's Untangle, while it's still open: one Continue in the queue, and its stop marked in progress. */
  untangle?: UntangleContinue | null;
  /** How each gap the outcome's Untangle was opened for links to it (open or closed). */
  gapUntangles?: Record<string, GapUntangle>;
  /** The outcome already has its one Untangle, open or closed. */
  hasUntangle?: boolean;
  /** The node to open selected: a deep link from Field Notes. */
  initialConcept?: string | null;
}) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const { outcome, evidence } = data;

  // The learner's wording wins immediately; the server catches up on refresh.
  const [pendingLabel, setPendingLabel] = useState<string | null>(null);
  const label = pendingLabel ?? outcome.label;
  useEffect(() => {
    if (pendingLabel !== null && pendingLabel === outcome.label) setPendingLabel(null);
  }, [outcome.label, pendingLabel]);
  // The outcome as staleness and readers see it, with the learner's latest headline.
  const current = useMemo(() => ({ label, statement: outcome.statement, purpose: outcome.purpose }), [label, outcome.statement, outcome.purpose]);

  const [detached, setDetached] = useState<string[]>([]);
  const attachments = useMemo(() => data.attachments.filter((a) => !detached.includes(a.id)), [data.attachments, detached]);

  // ---------------------------------------------------------------------
  // Streaming runs: one pipeline per attachment that needs a plan
  // ---------------------------------------------------------------------

  const [runs, setRuns] = useState<Record<string, RunInfo>>({});
  const [refreshing, setRefreshing] = useState<Record<string, number>>({});
  const [retries, setRetries] = useState<Record<string, number>>({});
  const [checkNonce, setCheckNonce] = useState(0);
  const [unconfirmed, setUnconfirmed] = useState(false);

  const jobs = useMemo<RunJob[]>(
    () =>
      attachments.flatMap((a) => {
        const refreshN = refreshing[a.id] ?? 0;
        if (a.plan && refreshN === 0) return [];
        return [
          {
            key: `${a.id}:${refreshN}:${retries[a.id] ?? 0}`,
            attachmentId: a.id,
            resourceId: a.resource.id,
            needsReading: !a.resource.understood,
            refresh: Boolean(a.plan),
          },
        ];
      }),
    [attachments, refreshing, retries],
  );

  const onUpdate = useCallback((attachmentId: string, info: RunInfo) => {
    setRuns((prev) => ({ ...prev, [attachmentId]: info }));
  }, []);

  // Once the server has the plan, the streamed copy has done its job.
  useEffect(() => {
    const settled: string[] = [];
    for (const a of attachments) {
      if (runs[a.id]?.status !== "saving") continue;
      const wasRefresh = (refreshing[a.id] ?? 0) > 0;
      if (a.plan && (!wasRefresh || !planIsStale(a, { label: outcome.label, statement: outcome.statement, purpose: outcome.purpose }))) settled.push(a.id);
    }
    if (!settled.length) return;
    setRuns((prev) => omit(prev, settled));
    setRefreshing((prev) => omit(prev, settled));
  }, [attachments, runs, refreshing, outcome.label, outcome.statement, outcome.purpose]);

  // Drop reports from jobs that no longer exist (detached, or planned elsewhere).
  useEffect(() => {
    const live = new Set(jobs.map((j) => j.attachmentId));
    const orphans = Object.keys(runs).filter((id) => !live.has(id));
    if (orphans.length) setRuns((prev) => omit(prev, orphans));
  }, [jobs, runs]);

  // Plans are saved server-side after the stream closes: nudge the page until it shows up.
  const savingCount = Object.values(runs).filter((r) => r.status === "saving").length;
  useEffect(() => {
    if (!savingCount) {
      setUnconfirmed(false);
      return;
    }
    setUnconfirmed(false);
    router.refresh();
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      if (tries > 8) {
        clearInterval(timer);
        setUnconfirmed(true);
        return;
      }
      router.refresh();
    }, 1500);
    return () => clearInterval(timer);
  }, [savingCount, router, checkNonce]);

  const refreshPlan = useCallback((attachmentId: string) => {
    setRuns((prev) => omit(prev, [attachmentId]));
    setRefreshing((prev) => ({ ...prev, [attachmentId]: (prev[attachmentId] ?? 0) + 1 }));
  }, []);
  const retryPlan = useCallback((attachmentId: string) => {
    setRuns((prev) => omit(prev, [attachmentId]));
    setRetries((prev) => ({ ...prev, [attachmentId]: (prev[attachmentId] ?? 0) + 1 }));
  }, []);

  // ---------------------------------------------------------------------
  // Views: saved plan + whatever is streaming, per attachment
  // ---------------------------------------------------------------------

  const entries = useMemo<AttachmentEntry[]>(
    () =>
      attachments.map((a) => {
        const run = runs[a.id];
        const view = viewOfPlan({ saved: a.plan, streamed: run?.finalPlan ?? run?.plan, done: Boolean(run?.finalPlan) });
        const inFlight = run && (run.status === "reading" || run.status === "planning" || run.status === "saving");
        return {
          attachment: a,
          view,
          run,
          stale: Boolean(a.plan) && planIsStale(a, current) && !inFlight,
          seen: a.plan ? resourceCoverage(a.plan, a.resource.segments, a.coverage) : 0,
        };
      }),
    [attachments, runs, current],
  );

  const busy = jobs.some((j) => runs[j.attachmentId]?.status !== "error");
  const workingRuns = Object.entries(runs).filter(([, r]) => r.status === "reading" || r.status === "planning");
  const firstWorking = workingRuns[0]?.[1];
  const stageLabel =
    firstWorking?.status === "reading"
      ? "Reading the video"
      : firstWorking
        ? (() => {
            const key = stagesOf(firstWorking.plan, false).find((s) => s.state === "active")?.key;
            return key ? STAGE_LABELS[key] : null;
          })()
        : null;

  // The map: what the server remembers + nodes still streaming in. Keyed by identity so layout stays calm.
  const rawMap = useMemo(() => {
    let merged: { nodes: MapNode[]; edges: MapEdge[] } = { nodes: outcome.nodes, edges: outcome.edges };
    for (const e of entries) {
      if (e.run) merged = mergeMaps(merged, { nodes: e.view.nodes, edges: e.view.edges });
    }
    return merged;
  }, [entries, outcome.nodes, outcome.edges]);
  const mapSig = mapSignature(rawMap.nodes, rawMap.edges);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const liveMap = useMemo(() => rawMap, [mapSig]);

  const states = useMemo<Record<string, ProgressState>>(
    () => deriveNodeStates({ nodes: liveMap.nodes, progress: outcome.progress }),
    [liveMap, outcome.progress],
  );

  // Demonstrated nodes that held up in a Follow-up Challenge.
  const heldUpIds = useMemo(() => Object.entries(outcome.progress).flatMap(([id, p]) => (p.heldUp && p.state === "demonstrated" ? [id] : [])), [outcome.progress]);

  // Challenges, gaps and the queue, across every attachment.
  const challenges = useMemo<ChallengeEntry[]>(() => {
    const seen = new Set<string>();
    const out: ChallengeEntry[] = [];
    for (const e of entries) {
      for (const c of e.view.challenges) {
        if (seen.has(c.id)) continue;
        seen.add(c.id);
        out.push({ challenge: c, attachmentId: e.attachment.id, attempts: evidence.filter((ev) => ev.challengeId === c.id).length });
      }
    }
    return out;
  }, [entries, evidence]);
  const challengeById = useMemo(() => new Map(challenges.map((c) => [c.challenge.id, c])), [challenges]);

  // A gap is named by the plan that raised it: two plans can both say "gap-1".
  const gaps = useMemo<PocketGap[]>(
    () => entries.flatMap((e) => e.view.gaps.map((g) => ({ ...g, attachmentId: e.attachment.id, key: gapKey(e.attachment.id, g.id) }))),
    [entries],
  );

  const pockets = useMemo<PocketEntry[]>(
    () =>
      gaps.map((gap) => {
        const node = gap.nodeId ? liveMap.nodes.find((n) => n.id === gap.nodeId) : undefined;
        const match = gap.nodeId ? challenges.find((c) => c.challenge.nodeIds.includes(gap.nodeId!)) : undefined;
        const covering = coveringAttachment(attachments, gap.attachmentId, gap.id);
        return {
          gap,
          shown: gap.nodeId ? states[gap.nodeId] === "demonstrated" : false,
          nodeLabel: node?.label ?? null,
          challenge: match ? { challenge: match.challenge, attachmentId: match.attachmentId } : null,
          coveredBy: covering?.focus
            ? { attachmentId: covering.id, title: covering.resource.title, window: covering.focus.window, planned: Boolean(covering.plan) }
            : null,
        };
      }),
    [gaps, liveMap.nodes, challenges, states, attachments],
  );
  // The gaps an Untangle can teach, each with the moment in its video it unlocks.
  const untangleable = useMemo<Record<string, UntangleGap>>(() => {
    const out: Record<string, UntangleGap> = {};
    for (const gap of gaps) {
      const segments = entries.find((e) => e.attachment.id === gap.attachmentId)?.attachment.resource.segments ?? [];
      const g = untangleGap(gap, { segments, edges: liveMap.edges });
      if (g) out[gap.key] = g;
    }
    return out;
  }, [gaps, entries, liveMap.edges]);
  const untangled = (p: PocketEntry) => gapUntangles[p.gap.key]?.status === "untangled";

  const gapNodeIds = useMemo(
    () => pockets.filter((p) => !p.shown && !p.coveredBy && gapUntangles[p.gap.key]?.status !== "untangled" && p.gap.nodeId && liveMap.nodes.some((n) => n.id === p.gap.nodeId)).map((p) => p.gap.nodeId!),
    [pockets, liveMap.nodes, gapUntangles],
  );

  // Open repairs lead the queue: a look at the segment that best teaches the idea, then a re-check.
  // With nothing attached that teaches it, the re-check carries the finder instead.
  const [clearedRepairs, setClearedRepairs] = useState<string[]>([]);
  const repairQueue = useMemo<QueueEntry[]>(() => {
    const sources = entries.map((e) => ({
      attachmentId: e.attachment.id,
      resourceTitle: e.attachment.resource.title,
      plan: { segments: e.view.segments, nodes: e.view.nodes },
      segments: e.attachment.resource.segments,
    }));
    return data.repairs
      .filter((r) => !clearedRepairs.includes(r.id))
      .flatMap((repair) => {
        const label = repair.nodeId ? (liveMap.nodes.find((n) => n.id === repair.nodeId)?.label ?? null) : null;
        const teaching = teachingSegment(repair.nodeId, sources);
        const finder = offersFinder(repair, sources)
          ? {
              target: { api: `/api/repairs/${repair.id}/candidates`, hash: repair.finder.hash, resourceCriteria: repair.finder.resourceCriteria, noun: "idea" as const },
              saved: data.repairFinds.find((f) => f.repairId === repair.id),
            }
          : undefined;
        return repairQueueItems(repair, label, teaching).map((item): QueueEntry => ({
          key: item.id,
          item,
          attachmentId: item.attachmentId,
          resourceTitle: teaching?.resourceTitle ?? null,
          done: false,
          action:
            item.step === "look" && teaching
              ? { type: "watch", href: `/o/${outcome.id}/watch/${teaching.attachmentId}?t=${Math.round(teaching.segment.start)}` }
              : { type: "challenge", challenge: repair.recheck, attachmentId: item.attachmentId, source: "repair" },
          repairId: item.step === "recheck" ? repair.id : undefined,
          finder: item.step === "recheck" ? finder : undefined,
        }));
      });
  }, [data.repairs, data.repairFinds, clearedRepairs, entries, liveMap.nodes, outcome.id]);

  const clearRepair = useCallback(
    async (repairId: string) => {
      setClearedRepairs((ids) => [...ids, repairId]);
      const res = await fetch(`/api/repairs/${repairId}/clear`, { method: "POST" }).catch(() => null);
      if (!res?.ok) setClearedRepairs((ids) => ids.filter((id) => id !== repairId));
      router.refresh();
    },
    [router],
  );

  const planQueue = useMemo<QueueEntry[]>(() => {
    const gapKeys = new Set(gaps.map((g) => g.key));
    const assessed = evidence.map((e) => ({ challengeId: e.challengeId, assessed: Boolean(e.assessment) }));
    return entries.flatMap((e) =>
      e.view.queue.map((item) => {
        const seg = item.segmentIndex !== null ? e.attachment.resource.segments[item.segmentIndex] : undefined;
        const ch = item.challengeId ? challengeById.get(item.challengeId) : undefined;
        let action: QueueAction | null = null;
        if ((item.kind === "reflect" || item.kind === "create") && ch) action = { type: "challenge", challenge: ch.challenge, attachmentId: ch.attachmentId };
        else if (seg) action = { type: "watch", href: `/o/${outcome.id}/watch/${e.attachment.id}?t=${Math.round(seg.start)}` };
        else if (ch) action = { type: "challenge", challenge: ch.challenge, attachmentId: ch.attachmentId };
        else if (item.gapId && gapKeys.has(gapKey(e.attachment.id, item.gapId))) action = { type: "gap", gapId: gapKey(e.attachment.id, item.gapId) };
        return {
          key: `${e.attachment.id}:${item.id}`,
          item,
          attachmentId: e.attachment.id,
          resourceTitle: e.attachment.resource.title,
          done: isQueueItemDone(item, {
            segments: e.attachment.resource.segments,
            coverage: e.attachment.coverage,
            lastPositionSeconds: e.attachment.lastPositionSeconds,
            evidence: assessed,
          }),
          action,
        };
      }),
    );
  }, [entries, gaps, challengeById, evidence, outcome.id]);
  // A resource added to close a gap leads with its window, ahead of earlier resources.
  const focusedQueue = useMemo(
    () =>
      withFocusedWindowsFirst(
        planQueue,
        attachments.map((a) => ({ id: a.id, focus: a.focus, segments: a.resource.segments })),
      ),
    [planQueue, attachments],
  );
  const queue = useMemo(() => {
    const rest = withRepairsFirst(repairQueue, focusedQueue);
    if (!untangle) return rest;
    // The queue holds one Continue item for the Untangle, ahead of everything else.
    const item: QueueView = { id: "untangle", kind: "continue", title: untangle.label, why: untangle.why, segmentIndex: null, nodeIds: untangle.stopKey ? [untangle.stopKey] : [], gapId: null, challengeId: null, minutes: 0 };
    return [{ key: "untangle", item, attachmentId: null, resourceTitle: null, done: false, action: { type: "watch" as const, href: untangle.href } }, ...rest];
  }, [repairQueue, focusedQueue, untangle]);

  const evidenceRows = useMemo<EvidenceRow[]>(
    () =>
      evidence.map((ev) => ({
        id: ev.id,
        createdAt: ev.createdAt,
        challengeTitle: ev.challengeId ? (challengeById.get(ev.challengeId)?.challenge.title ?? null) : null,
        assessment: ev.assessment,
        accepted: Boolean(ev.acceptedAt),
        moved: Object.entries(outcome.progress)
          .filter(([, p]) => p.evidenceIds.includes(ev.id))
          .map(([nodeId, p]) => ({ nodeId, label: liveMap.nodes.find((n) => n.id === nodeId)?.label ?? nodeId, state: p.state })),
      })),
    [evidence, challengeById, outcome.progress, liveMap.nodes],
  );

  // ---------------------------------------------------------------------
  // Interaction: selection, highlight, celebration, coach
  // ---------------------------------------------------------------------

  const [selectedId, setSelectedId] = useState<string | null>(initialConcept);
  const selectedNode = selectedId ? (liveMap.nodes.find((n) => n.id === selectedId) ?? null) : null;
  const [hover, setHover] = useState<string[]>([]);
  const highlight = useMemo(() => hover.filter((id) => liveMap.nodes.some((n) => n.id === id)), [hover, liveMap.nodes]);
  const mapRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // The inspector opens at the top of the panel; bring it into view wherever the panel was scrolled.
  useEffect(() => {
    if (selectedId) panelRef.current?.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }, [selectedId, reduce]);

  const [celebrate, setCelebrate] = useState<string[]>([]);
  const progressSig = Object.entries(outcome.progress)
    .map(([id, p]) => `${id}:${p.state}:${p.updatedAt}`)
    .join("|");
  // Moves the learner just accepted are celebrated when the coach closes, not while it covers the map.
  const suppressCelebrate = useRef(false);
  const pendingMoved = useRef<string[]>([]);
  useEffect(() => {
    if (suppressCelebrate.current) {
      suppressCelebrate.current = false;
      return;
    }
    const ids = recentlyUpdated(outcome.progress, Date.now());
    if (!ids.length) return;
    setCelebrate(ids);
    const t = setTimeout(() => setCelebrate([]), 7000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [progressSig]);

  const [coach, setCoach] = useState<{ challenge: Challenge; attachmentId: string | null; source: ChallengeSource } | null>(null);
  const [coachOpen, setCoachOpen] = useState(false);
  const onCoachOpenChange = useCallback(
    (open: boolean) => {
      setCoachOpen(open);
      if (open || !pendingMoved.current.length) return;
      // Bring the map into view first, then let the nodes grow where the learner can see them.
      const ids = pendingMoved.current;
      pendingMoved.current = [];
      mapRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      setTimeout(() => {
        setCelebrate(ids);
        setTimeout(() => setCelebrate([]), 7000);
      }, reduce ? 0 : 750);
    },
    [reduce],
  );
  const openChallenge = useCallback((challenge: Challenge, attachmentId: string | null, source: ChallengeSource = "plan") => {
    setCoach({ challenge, attachmentId, source });
    setCoachOpen(true);
  }, []);

  // A Follow-up Challenge opened from the Desk: once its challenge is ready, it runs in the coach.
  const [opening, setOpening] = useState(followUp);
  const settleOpening = useCallback(() => {
    setOpening(null);
    // Drop ?followUp so a refresh doesn't open it again.
    window.history.replaceState(null, "", `/o/${outcome.id}`);
  }, [outcome.id]);

  // With nothing attached, adding a resource is the only useful move, so start there.
  const [tab, setTab] = useState<PanelTab>(() => (data.attachments.length ? "plan" : "sources"));
  const [focusedGap, setFocusedGap] = useState<string | null>(null);
  // Find something to watch, from the First Move card: Sources, with the link box ready.
  const [findingToWatch, setFindingToWatch] = useState(false);
  useEffect(() => {
    const open = () => {
      setTab("sources");
      setFindingToWatch(true);
      setTimeout(() => {
        const input = document.querySelector<HTMLInputElement>("#resources input");
        input?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
        input?.focus({ preventScroll: true });
      }, 60);
    };
    window.addEventListener(FIND_TO_WATCH_EVENT, open);
    return () => window.removeEventListener(FIND_TO_WATCH_EVENT, open);
  }, [reduce]);
  // Arrived from an Untangle that found no solid ground: the same move. Dropped from the URL so a refresh doesn't repeat it.
  useEffect(() => {
    if (!findToWatch) return;
    window.history.replaceState(null, "", `/o/${outcome.id}`);
    requestFindToWatch();
  }, [findToWatch, outcome.id]);
  const focusGap = useCallback(
    (gapId: string) => {
      setTab("gaps");
      setFocusedGap(gapId);
      // Let the Gaps tab render before scrolling to the pocket.
      setTimeout(() => {
        document.getElementById(`gap-${gapId}`)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
        panelRef.current?.focus({ preventScroll: true });
      }, 60);
      setTimeout(() => setFocusedGap((cur) => (cur === gapId ? null : cur)), 2600);
    },
    [reduce],
  );


  const selectFromElsewhere = useCallback(
    (nodeId: string) => {
      setSelectedId(nodeId);
      mapRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    },
    [reduce],
  );

  const staleEntries = entries.filter((e) => e.stale);
  const attachedResourceIds = attachments.map((a) => a.resource.id);
  const stripRuns: StripRun[] = Object.entries(runs).flatMap(([id, run]) => {
    const a = attachments.find((x) => x.id === id);
    return a ? [{ attachmentId: id, title: a.resource.title, run }] : [];
  });

  const openGaps = pockets.filter((p) => !p.shown && !p.coveredBy && !untangled(p)).length;
  const tabs: { key: PanelTab; label: string; count?: number }[] = [
    { key: "plan", label: "Next up", count: queue.filter((q) => !q.done).length || undefined },
    { key: "gaps", label: "Gaps", count: openGaps || undefined },
    { key: "evidence", label: "Evidence", count: challenges.length || undefined },
    { key: "sources", label: "Sources", count: attachments.length || undefined },
  ];

  return (
    <main className="flex flex-col lg:h-[calc(100dvh-3rem)] lg:overflow-hidden">
      {jobs.map((job) => (
        <PlanRunner key={job.key} job={job} onUpdate={onUpdate} />
      ))}

      <div className="relative z-20 shrink-0 border-b border-rule-soft px-4 py-2 sm:px-6">
        <div className="flex min-h-9 flex-wrap items-center gap-x-4 gap-y-2 lg:flex-nowrap">
          <OutcomeHero
            outcomeId={outcome.id}
            label={label}
            origin={outcome.origin}
            calibration={outcome.calibration}
            statement={outcome.statement}
            purpose={outcome.purpose}
            onRefined={(next) => {
              setPendingLabel(next);
              router.refresh();
            }}
          />
          <PipelineStrip runs={stripRuns} unconfirmed={unconfirmed} onCheckAgain={() => setCheckNonce((n) => n + 1)} />
        </div>

        <AnimatePresence initial={false}>
          {staleEntries.length > 1 && !busy ? (
            <motion.div
              key="stale-all"
              initial={reduce ? false : { opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <div className="mt-1.5 mb-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md bg-ember-wash py-1 pr-1 pl-3">
                <p className="min-w-0 flex-1 text-small text-ink lg:truncate">
                  <span className="font-medium">{staleEntries.length} plans were made for your earlier wording.</span> Refresh when you’d like them to
                  reflect your new words.
                </p>
                <Button size="sm" variant="secondary" className="h-6" onClick={() => staleEntries.forEach((e) => refreshPlan(e.attachment.id))}>
                  <RefreshCw className="size-3" aria-hidden /> Refresh them all
                </Button>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_24rem] xl:grid-cols-[minmax(0,1fr)_27rem]">
        <div ref={mapRef} className="flex min-h-0 scroll-mt-12 flex-col px-4 py-4 sm:px-6 lg:overflow-y-auto">
          <MapPanel
            className="min-h-0 flex-1"
            map={{
              nodes: liveMap.nodes,
              edges: liveMap.edges,
              states,
              highlight,
              celebrate,
              gapNodeIds,
              heldUpIds,
              inProgressIds: untangle?.stopKey ? [untangle.stopKey] : undefined,
              selectedId,
              detailHead: (node) => {
                const nutshell = data.nutshells[node.id];
                return nutshell ? <NutshellHead conceptId={nutshell.conceptId} read={nutshell} definition={node.description} editable={false} /> : undefined;
              },
              onSelect: setSelectedId,
              neighbours: data.neighbours,
            }}
            working={busy}
            stageLabel={stageLabel}
            hasAttachments={attachments.length > 0}
          />
        </div>

        <aside aria-label="About this outcome" className="flex min-h-0 flex-col border-t border-rule-soft lg:border-t-0 lg:border-l">
          <div
            role="tablist"
            aria-label="Workspace panels"
            onKeyDown={(e) => {
              const at = tabs.findIndex((t) => t.key === tab);
              const to =
                e.key === "ArrowRight" ? (at + 1) % tabs.length : e.key === "ArrowLeft" ? (at - 1 + tabs.length) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
              if (to < 0) return;
              e.preventDefault();
              setTab(tabs[to]!.key);
              document.getElementById(`tab-${tabs[to]!.key}`)?.focus();
            }} className="sticky top-12 z-10 flex shrink-0 gap-1 border-b border-rule-soft bg-paper/95 px-3 lg:static">
            {tabs.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                id={`tab-${t.key}`}
                aria-selected={tab === t.key}
                aria-controls="workspace-panel"
                tabIndex={tab === t.key ? 0 : -1}
                onClick={() => setTab(t.key)}
                className={cn(
                  "relative inline-flex h-10 items-center gap-1.5 px-2 text-ui transition-colors",
                  tab === t.key ? "font-medium text-ink" : "text-ink-faint hover:text-ink",
                )}
              >
                {t.label}
                {t.count ? <span className="font-mono text-label text-ink-faint">{t.count}</span> : null}
                {tab === t.key ? <span aria-hidden className="absolute inset-x-1.5 -bottom-px h-0.5 rounded-full bg-ink" /> : null}
              </button>
            ))}
          </div>

          <div ref={panelRef} id="workspace-panel" role="tabpanel" tabIndex={-1} aria-labelledby={`tab-${tab}`} className="outline-none min-h-0 flex-1 px-4 py-4 sm:px-5 lg:overflow-y-auto">
            {selectedNode ? (
              <NodeInspector
                node={selectedNode}
                state={states[selectedNode.id] ?? "not-yet"}
                entries={entries}
                outcomeId={outcome.id}
                gap={gaps.find((g) => g.nodeId === selectedNode.id)}
                challenges={challenges}
                alsoIn={data.alsoIn[selectedNode.id] ?? []}
                nutshell={data.nutshells[selectedNode.id]}
                heldUp={outcome.progress[selectedNode.id]?.state === "demonstrated" ? outcome.progress[selectedNode.id]?.heldUp : undefined}
                untangleHref={untangle && untangle.stopKey === selectedNode.id ? untangle.href : undefined}
                onOpenChallenge={openChallenge}
                onClear={() => setSelectedId(null)}
              />
            ) : null}

            {tab === "plan" ? (
              <div className="space-y-8">
                <FitPanel
                  entries={entries}
                  outcomeId={outcome.id}
                  onRefresh={refreshPlan}
                  onRetry={retryPlan}
                  onHighlight={setHover}
                  onAddResource={() => setTab("sources")}
                />
                <NextUp
                  entries={queue}
                  working={busy}
                  hasAttachments={attachments.length > 0}
                  multi={attachments.length > 1}
                  onHighlight={setHover}
                  onOpenChallenge={openChallenge}
                  onFocusGap={focusGap}
                  onClearRepair={(id) => void clearRepair(id)}
                  onAttached={() => router.refresh()}
                />
              </div>
            ) : tab === "gaps" ? (
              <GapsSection
                pockets={pockets}
                finds={data.finds}
                working={busy}
                hasPlan={entries.some((e) => e.view.fit)}
                outcomeId={outcome.id}
                attachedResourceIds={attachedResourceIds}
                focusedGapId={focusedGap}
                onAttached={() => router.refresh()}
                onHighlight={setHover}
                onSelectNode={selectFromElsewhere}
                onOpenChallenge={openChallenge}
                untangleable={untangleable}
                untangles={gapUntangles}
                hasUntangle={hasUntangle}
              />
            ) : tab === "evidence" ? (
              <EvidenceSection challenges={challenges} rows={evidenceRows} nodes={liveMap.nodes} working={busy} onOpenChallenge={openChallenge} />
            ) : (
              <ResourcesSection
                entries={entries}
                outcomeId={outcome.id}
                searchFor={findingToWatch ? capabilityOf(current) : null}
                onAttached={() => router.refresh()}
                onDetached={(id) => {
                  setDetached((d) => [...d, id]);
                  router.refresh();
                }}
                onRefresh={refreshPlan}
                onRetry={retryPlan}
              />
            )}
          </div>
        </aside>
      </div>

      {opening ? (
        <FollowUpOpener
          followUp={opening}
          onReady={(challenge) => {
            settleOpening();
            openChallenge(challenge, null, "follow-up");
          }}
          onDismiss={settleOpening}
        />
      ) : null}

      {coach ? (
        <CoachPanel
          key={`${coach.source}:${coach.challenge.id}`}
          outcomeId={outcome.id}
          outcomeLabel={label}
          attachmentId={coach.attachmentId}
          challenge={coach.challenge}
          source={coach.source}
          nodes={liveMap.nodes}
          nodeStates={states}
          open={coachOpen}
          onOpenChange={onCoachOpenChange}
          onProgressAccepted={(updates) => {
            pendingMoved.current = updates.map((u) => u.nodeId);
            suppressCelebrate.current = true;
            setTimeout(() => {
              suppressCelebrate.current = false;
            }, 10_000);
            router.refresh();
          }}
        />
      ) : null}
    </main>
  );
}
