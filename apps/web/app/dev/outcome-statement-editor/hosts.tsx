"use client";
/**
 * PROTOTYPE — throwaway. Stand-ins for the three real surfaces, built from the
 * real components where they don't need data (Masthead, SectionHead,
 * ActionBar, ImportBar), so each variant sits in something like its home.
 */
import { ArrowRight, RefreshCw } from "lucide-react";
import { Masthead } from "@/components/reading/masthead";
import { ActionBar, type BarState } from "@/components/reading/action-bar";
import { ImportBar } from "@/components/desk/import-bar";
import { thumbnailFor } from "@/components/desk/format";
import { SectionHead } from "@/components/ui/section-head";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { Articulation } from "./articulation";
import { VIDEO } from "./fixtures";

export function PickerHost({ a, children }: { a: Articulation; children: React.ReactNode }) {
  const { s } = a;
  const noop = () => {};
  let bar: BarState;
  if (!s.source) bar = { kind: "pick", message: "Your options are ready — choose the one that feels like you.", onGo: noop };
  else if (s.reflection !== "confirmed")
    bar = { kind: "incomplete", message: a.canConfirm ? "Say “That’s it” when it sounds like you." : "A tap or two and it’s yours.", preview: s.headline, onOpen: noop, onGo: noop };
  else bar = { kind: "ready", message: "Your words, your map. Broadly will draw the plan next.", preview: s.headline, onOpen: noop };

  return (
    <div className="lg:grid lg:h-[calc(100dvh-4rem)] lg:grid-cols-[minmax(0,1fr)_28rem] lg:overflow-hidden">
      <div className="min-w-0 lg:overflow-y-auto">
        <div className="mx-auto max-w-3xl space-y-8 px-4 pt-6 pb-10 sm:px-6">
          <Masthead
            title={VIDEO.title}
            author={VIDEO.creator}
            thumbnail={thumbnailFor(VIDEO.externalId)}
            url={`https://www.youtube.com/watch?v=${VIDEO.externalId}`}
            lengthLabel={VIDEO.length}
            mode="done"
            steps={[
              { key: "watch", label: "Watching", state: "done" },
              { key: "ideas", label: "The ideas", state: "done" },
              { key: "shape", label: "The timeline", state: "done" },
              { key: "offers", label: "What you could do", state: "done" },
            ]}
            longWait={false}
          />
          <section className="max-w-2xl">
            <p className="display display-italic text-display leading-snug font-medium text-balance">{VIDEO.oneLiner}</p>
            <p className="mt-3 text-body leading-relaxed text-ink-soft">{VIDEO.summary}</p>
          </section>
          <div className="rounded-lg border border-dashed border-rule p-6 text-center text-small text-ink-faint">
            The ideas constellation and the timeline sit here in the real Reading Room.
          </div>
        </div>
      </div>
      <aside className="flex min-h-0 flex-col border-t border-rule-soft lg:border-t-0 lg:border-l">
        <div className="min-h-0 flex-1 px-4 pt-6 pb-28 sm:px-5 lg:overflow-y-auto lg:pb-8">{children}</div>
        <ActionBar state={bar} />
      </aside>
    </div>
  );
}

export function DeskHeading({ children }: { children?: React.ReactNode }) {
  return (
    <>
      <p className="eyebrow">Your desk</p>
      <h1 className="display mt-2 text-display-lg font-medium">
        Paste something you’re <span className="display-italic text-living">learning from.</span>
      </h1>
      {children}
    </>
  );
}

export function DeskImport() {
  return <ImportBar allowance={null} />;
}

/** Learner Home with a couple of existing maps underneath, so the hero has company. */
export function GoalHost({ children, a }: { children: React.ReactNode; a: Articulation }) {
  return (
    <main className="mx-auto max-w-6xl px-4 pt-8 pb-32 sm:px-6">
      {children}
      {a.s.reflection === "confirmed" && (
        <div className="mt-4 flex max-w-2xl items-center justify-between gap-3 rounded-lg border border-rule-soft bg-paper-sunk/50 px-4 py-3">
          <p className="display-italic truncate text-body">“{a.s.headline}”</p>
          <Button>
            Open this outcome <ArrowRight className="size-3.5" />
          </Button>
        </div>
      )}
      <section className="mt-12">
        <SectionHead label="Your maps" meta="2 maps" className="mb-3" />
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {["Explain how a network turns pixels into a digit guess", "Use git branches without losing work"].map((t) => (
            <li key={t} className="card p-4">
              <p className="display text-body leading-snug font-medium">{t}</p>
              <p className="mt-2 text-caption text-ink-faint">3 of 9 ideas shown · last opened Tuesday</p>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

const NODES = ["JSX & components", "Props", "useState", "useEffect", "Fetching", "Loading & error states", "Lists & keys"];

export function WorkspaceHost({ a, header }: { a: Articulation; header: React.ReactNode }) {
  const { s } = a;
  return (
    <div className="flex min-h-[calc(100dvh-4rem)] flex-col">
      <div className="relative z-20 shrink-0 border-b border-rule-soft px-4 py-2 sm:px-6">
        <div className="flex min-h-9 flex-wrap items-start gap-x-4 gap-y-2 lg:flex-nowrap">
          <div className="min-w-0 flex-1">{header}</div>
          <span
            className={cn(
              "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-caption",
              s.plans === "stale" ? "bg-ember-wash text-ember-deep" : "bg-living-wash text-living",
            )}
          >
            {s.plans === "stale" ? (
              <>
                <RefreshCw className="size-3" /> Plan made for an earlier version · refresh when ready
              </>
            ) : (
              "Plan ready"
            )}
          </span>
        </div>
      </div>
      <div className="grid flex-1 gap-6 p-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="relative grid min-h-[22rem] place-items-center overflow-hidden rounded-xl bg-paper-sunk/50">
          <div className="absolute inset-0 flex flex-wrap content-center justify-center gap-x-16 gap-y-14 p-10 opacity-70">
            {NODES.map((n, i) => (
              <span key={n} className={cn("rounded-full border px-3 py-1 text-caption", i < 3 ? "border-living bg-living-wash" : "border-rule")}>
                {n}
              </span>
            ))}
          </div>
          <div className="relative max-w-xs rounded-2xl border-2 border-living bg-paper px-4 py-3 text-center shadow-lg">
            <p className="eyebrow">Goal node · reads the capability</p>
            <p className="display mt-1 text-body leading-snug font-medium">{s.capability}</p>
          </div>
        </div>
        <aside>
          <SectionHead label="Next up" className="mb-2" />
          <ol className="space-y-2 text-small">
            <li className="rounded-md border border-rule-soft p-2.5">Watch 4:10–9:30 · how effects run</li>
            <li className="rounded-md border border-rule-soft p-2.5">Reflect: when would this re-render?</li>
            <li className="rounded-md border border-dashed border-dusk/60 bg-dusk-wash/50 p-2.5">
              <span className="eyebrow">Last challenge · climbs toward Shown By</span>
              <span className="mt-1 block">A smaller version of: {s.shownBy}</span>
            </li>
          </ol>
          {s.branchedOff && (
            <p className="mt-4 rounded-md bg-paper-sunk p-3 text-small text-ink-soft">
              Started separately: “{s.branchedOff}”. It opens as a goal-first outcome, branched from this one. This one is untouched.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
