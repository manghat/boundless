"use client";
/**
 * PROTOTYPE (#302). Throwaway. How does a Known Video look next to web results?
 *
 * The honest fact every variant must carry: Broadly has already watched this
 * video closely, and that is why it was tried. Never "other learners liked
 * this", never verified beyond the check. A pocket never claims a search it
 * skipped.
 *
 * A: same row, one plain line says where it came from.
 * B: two bands by source: "videos Broadly already knows" / "a fresh search".
 * C: jump-first: a Known Video shows Broadly's map of the whole video with the
 *    part for this gap marked; web results can't, and the difference speaks.
 */
import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { BookOpenCheck, Play, Plus, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { clock } from "@/lib/learning/finder";
import { PrototypeSwitcher } from "@/components/dev/prototype-switcher";
import { Disclosure } from "@/components/workspace/ui";

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

type Segment = { start: number; end: number; kind: "concept" | "worked-example" | "demonstration" | "other" };
type Cand = {
  id: string;
  source: "common-ground" | "search";
  externalId: string;
  title: string;
  author: string;
  duration: number;
  verdict: "closes" | "partly";
  confidence: string;
  window: { start: number; end: number };
  headline: string;
  provenance: string;
  /** Known Videos only: Broadly's segments of the whole video, from its understanding. */
  segments?: Segment[];
  /** Known Videos only: the learner already has it on another outcome. */
  inOutcome?: string;
};

const thumb = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;

const KNOWN_1: Cand = {
  id: "k1",
  source: "common-ground",
  externalId: "tIeHLnjs5U8",
  title: "Backpropagation calculus | Deep Learning Chapter 4",
  author: "3Blue1Brown",
  duration: 620,
  verdict: "closes",
  confidence: "fairly sure",
  window: { start: 112, end: 398 },
  headline: "Follows one weight's nudge through the chain rule, one link at a time",
  provenance: "Builds the chain of derivatives from a single neuron per layer, then shows how each factor reads as a sensitivity.",
  segments: [
    { start: 0, end: 112, kind: "other" },
    { start: 112, end: 250, kind: "concept" },
    { start: 250, end: 398, kind: "worked-example" },
    { start: 398, end: 520, kind: "concept" },
    { start: 520, end: 620, kind: "other" },
  ],
};
const KNOWN_2: Cand = {
  id: "k2",
  source: "common-ground",
  externalId: "Ilg3gGewQ5U",
  title: "What is backpropagation really doing? | Deep Learning Chapter 3",
  author: "3Blue1Brown",
  duration: 830,
  verdict: "partly",
  confidence: "fairly sure",
  window: { start: 300, end: 545 },
  headline: "Shows why the error flows backwards, before any calculus",
  provenance: "Gives the intuition for passing blame back layer by layer; the derivatives themselves come in the next video.",
  segments: [
    { start: 0, end: 90, kind: "other" },
    { start: 90, end: 300, kind: "concept" },
    { start: 300, end: 545, kind: "demonstration" },
    { start: 545, end: 700, kind: "concept" },
    { start: 700, end: 830, kind: "other" },
  ],
};
const WEB_1: Cand = {
  id: "w1",
  source: "search",
  externalId: "IN2XmBhILt4",
  title: "Neural Networks Pt. 2: Backpropagation Main Ideas",
  author: "StatQuest with Josh Starmer",
  duration: 1060,
  verdict: "closes",
  confidence: "fairly sure",
  window: { start: 240, end: 610 },
  headline: "Works the chain rule on a tiny network with real numbers",
  provenance: "Optimises one bias by hand, so each derivative in the chain gets a number you can check.",
};
const WEB_2: Cand = {
  id: "w2",
  source: "search",
  externalId: "Ixl3nykKG9M",
  title: "The chain rule, explained visually",
  author: "Example Channel",
  duration: 720,
  verdict: "partly",
  confidence: "a little unsure",
  window: { start: 60, end: 290 },
  headline: "The chain rule itself, with no network in sight",
  provenance: "Solid on composition of functions; you'd still need to map it onto weights yourself.",
};

type ScenarioKey = "mixed" | "skipped" | "have-it" | "repair";
const SCENARIOS: Record<ScenarioKey, { label: string; noun: "gap" | "idea"; candidates: Cand[]; searchedFor: string[] }> = {
  mixed: { label: "Known + web", noun: "gap", candidates: [KNOWN_1, WEB_1, WEB_2], searchedFor: ["backpropagation chain rule explained", "chain rule neural network worked example"] },
  skipped: { label: "Search skipped", noun: "gap", candidates: [KNOWN_1, KNOWN_2], searchedFor: [] },
  "have-it": { label: "You have it", noun: "gap", candidates: [{ ...KNOWN_1, inOutcome: "Build a neural net from scratch" }, WEB_1], searchedFor: ["backpropagation chain rule explained"] },
  repair: { label: "In a repair", noun: "idea", candidates: [KNOWN_1, WEB_1], searchedFor: ["chain rule backpropagation short"] },
};

const VARIANTS = [
  { key: "A", name: "One plain line" },
  { key: "B", name: "Two bands by source" },
  { key: "C", name: "Jump-first, Broadly's map of the video" },
  { key: "D", name: "B + subtle time bar (picked)" },
];

// ---------------------------------------------------------------------------
// Shared bits (the parts of today's CandidateRow every variant keeps)
// ---------------------------------------------------------------------------

const span = (c: Cand) => `${clock(c.window.start)}–${clock(c.window.end)}`;
const verdictWords = (c: Cand, noun: "gap" | "idea") => (c.verdict === "closes" ? (noun === "gap" ? "Closes this gap" : "Teaches this well") : "Gets you partway");

function Verdict({ c, noun }: { c: Cand; noun: "gap" | "idea" }) {
  return (
    <p className={cn("font-mono text-label uppercase tracking-[0.14em]", c.verdict === "closes" ? "text-living" : "text-ember-deep")}>
      {verdictWords(c, noun)} <span className="text-ink-faint normal-case tracking-normal">· {c.confidence}</span>
    </p>
  );
}

function Thumb({ c }: { c: Cand }) {
  return (
    <a href={`https://www.youtube.com/watch?v=${c.externalId}&t=${c.window.start}s`} target="_blank" rel="noreferrer" className="relative block self-start overflow-hidden rounded-md bg-paper-deep">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={thumb(c.externalId)} alt="" className="aspect-video w-full object-cover" />
      <span className="absolute right-1 bottom-1 rounded bg-ink/80 px-1 font-mono text-label text-paper">{span(c)}</span>
    </a>
  );
}

function Preview({ c, open }: { c: Cand; open: boolean }) {
  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
          <div className="pt-3">
            <div className="aspect-video overflow-hidden rounded-md bg-ink/90">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${c.externalId}?start=${c.window.start}&end=${c.window.end}&autoplay=1&rel=0`}
                title={`Preview of ${c.title}`}
                allow="autoplay; encrypted-media"
                className="size-full"
              />
            </div>
            <p className="mt-1.5 text-small text-ink-faint">Plays {span(c)}, then stops. Nothing is added until you say so.</p>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

function Actions({ c, noun, previewing, onPreview, jumpLabel }: { c: Cand; noun: "gap" | "idea"; previewing: boolean; onPreview: () => void; jumpLabel?: string }) {
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      <Button size="sm" variant="secondary" onClick={onPreview}>
        {previewing ? <X className="size-3" /> : <Play className="size-3" />}
        {previewing ? "Close" : (jumpLabel ?? `Try ${span(c)}`)}
      </Button>
      <Button size="sm">
        <Plus className="size-3" /> Add it for this {noun}
      </Button>
      <Button size="sm" variant="ghost">
        Not for me
      </Button>
    </div>
  );
}

function SkippedNote({ noun }: { noun: "gap" | "idea" }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-small text-ink-soft">
      <span>Broadly didn’t search the web this time: two videos it already knew passed the check.</span>
      <Button size="sm" variant="ghost" className="-ml-2.5">
        <Search className="size-3" /> Search the web for this {noun} too
      </Button>
    </div>
  );
}

function SearchedFor({ queries }: { queries: string[] }) {
  if (!queries.length) return null;
  return (
    <p className="flex flex-wrap gap-x-3 gap-y-1 text-small text-ink-faint">
      Searched for{" "}
      {queries.map((q) => (
        <span key={q} className="text-dusk">
          “{q}”
        </span>
      ))}
    </p>
  );
}

// ---------------------------------------------------------------------------
// Variant A: same row as today; one plain line under the title
// ---------------------------------------------------------------------------

function RowA({ c, noun }: { c: Cand; noun: "gap" | "idea" }) {
  const [p, setP] = useState(false);
  const known = c.source === "common-ground";
  return (
    <div>
      <div className="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3">
        <Thumb c={c} />
        <div className="min-w-0">
          <Verdict c={c} noun={noun} />
          <p className="display mt-0.5 text-body leading-snug">{c.headline}</p>
          <p className="mt-1 truncate text-small text-ink-soft">
            <span className="font-medium text-ink">{c.title}</span>
            <span className="text-ink-faint"> · {c.author}</span>
          </p>
          {known ? (
            <p className="mt-0.5 flex items-center gap-1 text-small text-ink-soft">
              <BookOpenCheck className="size-3.5 shrink-0 text-living" aria-hidden />
              {c.inOutcome ? <>Already in “{c.inOutcome}”. Broadly knows it well, so it looked here first.</> : <>Broadly has watched this one closely before, so it looked here first.</>}
            </p>
          ) : null}
          <p className="font-mono text-caption text-ink-faint">Watch {span(c)}</p>
          <Disclosure label="Why this one" className="mt-1">
            <div className="space-y-1 text-small leading-relaxed text-ink-soft">
              <p>{c.provenance}</p>
              {known ? <p className="text-ink-faint">Broadly understood this whole video earlier and it teaches this idea, so it was tried before searching. It was then checked for this {noun} from scratch, like any other video.</p> : null}
            </div>
          </Disclosure>
          <Actions c={c} noun={noun} previewing={p} onPreview={() => setP(!p)} />
        </div>
      </div>
      <Preview c={c} open={p} />
    </div>
  );
}

function VariantA({ s }: { s: (typeof SCENARIOS)[ScenarioKey] }) {
  return (
    <div className="space-y-2.5">
      <ul className="divide-y divide-dusk/20 border-t border-dusk/20">
        {s.candidates.map((c) => (
          <li key={c.id} className="py-3">
            <RowA c={c} noun={s.noun} />
          </li>
        ))}
      </ul>
      {s.searchedFor.length ? <SearchedFor queries={s.searchedFor} /> : <SkippedNote noun={s.noun} />}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Variant B: two bands by source
// ---------------------------------------------------------------------------

function RowB({ c, noun }: { c: Cand; noun: "gap" | "idea" }) {
  const [p, setP] = useState(false);
  return (
    <div>
      <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3">
        <Thumb c={c} />
        <div className="min-w-0">
          <Verdict c={c} noun={noun} />
          <p className="display mt-0.5 text-body leading-snug">{c.headline}</p>
          <p className="mt-1 truncate text-small text-ink-soft">
            <span className="font-medium text-ink">{c.title}</span>
            <span className="text-ink-faint"> · {c.author}</span>
          </p>
          {c.inOutcome ? <p className="text-small text-ink-faint">You already have this one in “{c.inOutcome}”.</p> : null}
          <Actions c={c} noun={noun} previewing={p} onPreview={() => setP(!p)} />
        </div>
      </div>
      <Preview c={c} open={p} />
    </div>
  );
}

/** D's subtle bar: a hairline of the whole video, the part for this gap a touch darker. */
function SubtleRibbon({ c, onJump }: { c: Cand; onJump: () => void }) {
  const pct = (t: number) => `${(t / c.duration) * 100}%`;
  return (
    <button type="button" onClick={onJump} className="group mt-1.5 flex w-full items-center gap-2" aria-label={`Jump to ${clock(c.window.start)}`}>
      <span className="relative h-1 flex-1 overflow-hidden rounded-full bg-rule-soft">
        <span className="absolute inset-y-0 rounded-full bg-living/70 group-hover:bg-living" style={{ left: pct(c.window.start), width: pct(c.window.end - c.window.start) }} />
      </span>
      <span className="shrink-0 font-mono text-caption text-ink-faint">
        {span(c)} of {clock(c.duration)}
      </span>
    </button>
  );
}

function RowD({ c, noun }: { c: Cand; noun: "gap" | "idea" }) {
  const [p, setP] = useState(false);
  const known = c.source === "common-ground";
  return (
    <div>
      <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-3">
        <Thumb c={c} />
        <div className="min-w-0">
          <Verdict c={c} noun={noun} />
          <p className="display mt-0.5 text-body leading-snug">{c.headline}</p>
          <p className="mt-1 truncate text-small text-ink-soft">
            <span className="font-medium text-ink">{c.title}</span>
            <span className="text-ink-faint"> · {c.author}</span>
          </p>
          {known ? <SubtleRibbon c={c} onJump={() => setP(true)} /> : null}
          {c.inOutcome ? <p className="mt-0.5 text-small text-ink-faint">Already in “{c.inOutcome}”.</p> : null}
          <Actions c={c} noun={noun} previewing={p} onPreview={() => setP(!p)} jumpLabel={known ? `Jump to ${clock(c.window.start)}` : undefined} />
        </div>
      </div>
      <Preview c={c} open={p} />
    </div>
  );
}

function VariantB({ s, Row = RowB }: { s: (typeof SCENARIOS)[ScenarioKey]; Row?: typeof RowB }) {
  const known = s.candidates.filter((c) => c.source === "common-ground");
  const web = s.candidates.filter((c) => c.source === "search");
  return (
    <div className="space-y-4">
      {known.length ? (
        <div className="rounded-md bg-living-wash/50 px-3 py-2.5">
          <p className="eyebrow text-living">From videos Broadly already knows</p>
          <p className="mt-0.5 text-small text-ink-soft">Broadly has watched these closely before, so it tried them first. Each was checked again for this {s.noun}.</p>
          <ul className="mt-2 divide-y divide-rule-soft">
            {known.map((c) => (
              <li key={c.id} className="py-2.5">
                <Row c={c} noun={s.noun} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {s.searchedFor.length ? (
        <div className="px-3">
          <p className="eyebrow">From a fresh search</p>
          <div className="mt-0.5">
            <SearchedFor queries={s.searchedFor} />
          </div>
          <ul className="mt-2 divide-y divide-rule-soft">
            {web.map((c) => (
              <li key={c.id} className="py-2.5">
                <Row c={c} noun={s.noun} />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="px-3">
          <p className="eyebrow">No fresh search</p>
          <SkippedNote noun={s.noun} />
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Variant C: jump-first; Broadly's map of the whole video
// ---------------------------------------------------------------------------

const SEG_CLASS: Record<Segment["kind"], string> = {
  concept: "bg-ink-faint/35",
  "worked-example": "bg-ink-faint/35",
  demonstration: "bg-ink-faint/35",
  other: "bg-rule-soft",
};

function Ribbon({ c, onJump }: { c: Cand; onJump: () => void }) {
  const pct = (t: number) => `${(t / c.duration) * 100}%`;
  return (
    <div>
      <button type="button" onClick={onJump} className="group relative block h-3 w-full overflow-hidden rounded-sm" aria-label={`Jump to ${clock(c.window.start)}`}>
        {c.segments!.map((s) => (
          <span key={s.start} className={cn("absolute inset-y-0 border-r border-paper", SEG_CLASS[s.kind])} style={{ left: pct(s.start), width: pct(s.end - s.start) }} />
        ))}
        <span className="absolute inset-y-0 rounded-sm bg-living ring-2 ring-living/30 transition-opacity group-hover:opacity-90" style={{ left: pct(c.window.start), width: pct(c.window.end - c.window.start) }} />
      </button>
      <div className="mt-1 flex justify-between font-mono text-caption text-ink-faint">
        <span>0:00</span>
        <span className="text-living">this {span(c)}</span>
        <span>{clock(c.duration)}</span>
      </div>
    </div>
  );
}

function RowC({ c, noun }: { c: Cand; noun: "gap" | "idea" }) {
  const [p, setP] = useState(false);
  const known = c.source === "common-ground";
  return (
    <div>
      <Verdict c={c} noun={noun} />
      <p className="display mt-0.5 text-body leading-snug">{c.headline}</p>
      <p className="mt-1 truncate text-small text-ink-soft">
        <span className="font-medium text-ink">{c.title}</span>
        <span className="text-ink-faint"> · {c.author}</span>
      </p>
      {known ? (
        <div className="mt-2">
          <Ribbon c={c} onJump={() => setP(true)} />
          <p className="mt-1 text-small text-ink-faint">
            {c.inOutcome ? `Broadly’s notes on this video, from “${c.inOutcome}”. ` : "Broadly’s notes on this video: it watched the whole thing before, so it looked here first. "}
            The green stretch is the part for this {noun}.
          </p>
        </div>
      ) : (
        <p className="mt-1 font-mono text-caption text-ink-faint">Found by searching · watch {span(c)}</p>
      )}
      <Actions c={c} noun={noun} previewing={p} onPreview={() => setP(!p)} jumpLabel={known ? `Jump to ${clock(c.window.start)}` : undefined} />
      <Preview c={c} open={p} />
    </div>
  );
}

function VariantC({ s }: { s: (typeof SCENARIOS)[ScenarioKey] }) {
  return (
    <div className="space-y-2.5">
      <ul className="divide-y divide-dusk/20 border-t border-dusk/20">
        {s.candidates.map((c) => (
          <li key={c.id} className="py-3.5">
            <RowC c={c} noun={s.noun} />
          </li>
        ))}
      </ul>
      {s.searchedFor.length ? <SearchedFor queries={s.searchedFor} /> : <SkippedNote noun={s.noun} />}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Hosts: an Exploration Pocket, or a Repair Activity in Next up
// ---------------------------------------------------------------------------

function PocketShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-dashed border-dusk/40 bg-dusk-wash/30 p-3.5">
      <p className="font-mono text-label uppercase tracking-[0.14em] text-dusk">Prerequisite gap</p>
      <h3 className="display mt-1 text-lead leading-snug">How the chain rule carries the error back</h3>
      <p className="mt-1 text-ui leading-relaxed text-ink-soft">The video assumes you can follow derivatives through several layers. Without that, backprop reads as magic.</p>
      <div className="mt-3 space-y-2.5">
        <div>
          <p className="eyebrow">What would close it</p>
          <p className="mt-0.5 text-ui leading-relaxed text-ink">Explaining how one weight’s change reaches the loss through each layer in turn.</p>
        </div>
        {children}
      </div>
    </div>
  );
}

function RepairShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="border-y border-rule-soft py-3">
      <div className="flex items-start gap-3">
        <span className="grid size-6 shrink-0 place-items-center rounded-md bg-ember-wash font-mono text-label text-ember-deep">R</span>
        <div>
          <p className="text-ui font-medium text-ink">Revisit: the chain rule multiplies sensitivities</p>
          <p className="text-small text-ink-soft">A two-minute re-check after.</p>
        </div>
      </div>
      <div className="mt-2 ml-9 space-y-2">
        <p className="text-small leading-relaxed text-ink-soft">None of your resources really teach this. Want me to find a short one?</p>
        {children}
      </div>
    </div>
  );
}

export function KnownVideoPrototype() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const variant = params.get("variant") ?? "A";
  const scenario = (params.get("scenario") as ScenarioKey) in SCENARIOS ? (params.get("scenario") as ScenarioKey) : "mixed";
  const s = SCENARIOS[scenario];
  const setScenario = (k: ScenarioKey) => {
    const q = new URLSearchParams(params.toString());
    q.set("scenario", k);
    router.replace(`${pathname}?${q}`, { scroll: false });
  };
  const body = variant === "D" ? <VariantB s={s} Row={RowD} /> : variant === "B" ? <VariantB s={s} /> : variant === "C" ? <VariantC s={s} /> : <VariantA s={s} />;
  const Shell = scenario === "repair" ? RepairShell : PocketShell;

  return (
    <div className="space-y-5">
      <div className="rounded-md border border-dashed border-rule px-3 py-2 font-mono text-caption text-ink-faint">
        PROTOTYPE · fixture data · nothing is saved. Variant {variant} · scenario “{s.label}”. Arrows or ← → switch variant.
      </div>
      <div role="group" aria-label="Scenario" className="inline-flex flex-wrap rounded-[var(--radius-control)] border border-rule bg-paper-raised p-0.5">
        {(Object.keys(SCENARIOS) as ScenarioKey[]).map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={scenario === k}
            onClick={() => setScenario(k)}
            className={cn("h-8 rounded-[calc(var(--radius-control)-2px)] px-3 text-ui", scenario === k ? "bg-ink text-paper" : "text-ink-soft hover:text-ink")}
          >
            {SCENARIOS[k].label}
          </button>
        ))}
      </div>
      <Shell>{body}</Shell>
      <PrototypeSwitcher variants={VARIANTS} />
    </div>
  );
}
