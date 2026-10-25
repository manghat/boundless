"use client";
/**
 * PROTOTYPE — Variant B, "Free text, Broadly reads along". One generous text
 * box is the hero: the learner's words, always the headline, even if vague.
 * Beside it, "Here's what I'll plan for" updates live as Broadly reads the
 * words (capability, Shown By, kind). The taps appear underneath as the words
 * call for them. Candidates and kinds are starting points that fill the box.
 */
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { SectionHead } from "@/components/ui/section-head";
import { cn } from "@/lib/cn";
import type { Articulation } from "./articulation";
import { CANDIDATES, KIND_WORDS, PURPOSES } from "./fixtures";
import { DeskHeading, DeskImport, GoalHost, PickerHost, WorkspaceHost } from "./hosts";
import { KindChip, PlanFor, PurposeTap, Reflection, ShownByTap, StartingPoint, pill } from "./parts";
import { CandidateMeta, EditOutcome, KindFirstRow, NearbyKinds } from "./shared";

export const name = "Free text, Broadly reads along";

/** A short "reading…" pulse after each pause in typing, standing in for live re-derivation. */
function useReading(text: string) {
  const [reading, setReading] = useState(false);
  useEffect(() => {
    if (!text) return;
    setReading(true);
    const t = setTimeout(() => setReading(false), 650);
    return () => clearTimeout(t);
  }, [text]);
  return reading;
}

function Box({ a, placeholder, autoFocus }: { a: Articulation; placeholder: string; autoFocus?: boolean }) {
  return (
    <div>
      <label className="eyebrow" htmlFor="b-box">
        I want to be able to…
      </label>
      <textarea
        id="b-box"
        // eslint-disable-next-line jsx-a11y/no-autofocus
        autoFocus={autoFocus}
        value={a.s.headline}
        onChange={(e) => {
          if (!a.s.source) a.dispatch({ type: "ownWords" });
          a.dispatch({ type: "headline", text: e.target.value.replace(/\n/g, " ") });
        }}
        rows={2}
        placeholder={placeholder}
        className="display mt-1.5 block w-full resize-none rounded-lg border border-rule bg-paper-raised px-3 py-2.5 text-lead leading-snug font-medium [field-sizing:content] placeholder:font-normal placeholder:text-ink-faint focus:border-living focus:ring-3 focus:ring-living/15 focus:outline-none"
      />
      <p className="mt-1 text-caption text-ink-faint">These words are what your map is called. Broadly works out the rest.</p>
    </div>
  );
}

function ReadAlong({ a, side }: { a: Articulation; side?: boolean }) {
  const reading = useReading(a.s.headline);
  return (
    <div className={cn("rounded-lg bg-paper-sunk/60 p-3 transition-opacity", reading && "opacity-60", side && "lg:sticky lg:top-4")}>
      <PlanFor a={a} title={reading ? "Reading your words…" : "Here’s what I’ll plan for"} />
    </div>
  );
}

function Taps({ a }: { a: Articulation }) {
  const { s } = a;
  if (s.headline.trim().length < 3 && s.source !== "kind-first") return null;
  return (
    <div className="space-y-5">
      {a.vague && !s.shownBy && (
        <p className="text-small text-ink-soft">
          “{a.vague[0]!.toUpperCase() + a.vague.slice(1)}” is hard to see from the outside, so I’ll ask how you’d show it. Your words stay as they are.
        </p>
      )}
      <PurposeTap a={a} />
      <ShownByTap a={a} />
      {a.purposeAnswered && s.shownBy && (
        <Reflection a={a} extra={<StartingPoint a={a} compact className="mt-3" />} />
      )}
    </div>
  );
}

export function Picker({ a }: { a: Articulation }) {
  const { s } = a;
  return (
    <PickerHost a={a}>
      <SectionHead label="What you could do" title="What would you like to be able to do?" className="mb-3" />
      <Box a={a} placeholder="…explain how a network turns pixels into a guess" />
      <div className="mt-3">
        <p className="text-small text-ink-faint">Or start from one of these, then make it yours:</p>
        <ul className="mt-1.5 space-y-1">
          {CANDIDATES.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => a.dispatch({ type: "pickCandidate", candidate: c })}
                className={cn("w-full rounded-md px-2 py-1.5 text-left hover:bg-paper-sunk/70", s.candidateId === c.id && "bg-living-wash/50")}
              >
                <span className="block text-small leading-snug text-ink">{c.label}</span>
                <CandidateMeta c={c} />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <KindFirstRow a={a} className="mt-3" />
      {s.source && (
        <div className="mt-6 space-y-5 border-t border-rule-soft pt-5">
          <ReadAlong a={a} />
          <Taps a={a} />
        </div>
      )}
    </PickerHost>
  );
}

export function Goal({ a }: { a: Articulation }) {
  const [tab, setTab] = useState<"video" | "goal">("goal");
  return (
    <GoalHost a={a}>
      <div className="max-w-5xl">
        <div className="max-w-2xl">
          <DeskHeading />
          <div role="tablist" className="mt-4 inline-flex rounded-lg border border-rule bg-paper-sunk/50 p-0.5 text-small">
            {(
              [
                ["video", "I have something to learn from"],
                ["goal", "I know what I want to do"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                role="tab"
                aria-selected={tab === id}
                type="button"
                onClick={() => setTab(id)}
                className={cn("rounded-md px-3 py-1.5", tab === id ? "bg-paper-raised text-ink shadow-sm" : "text-ink-soft hover:text-ink")}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {tab === "video" ? (
          <div className="mt-3 max-w-2xl">
            <DeskImport />
          </div>
        ) : (
          <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="space-y-5">
              <Box a={a} placeholder="learn React" autoFocus />
              <KindFirstRow a={a} disabled={a.s.headline.trim().length < 3} label="Or say what you want to do with it" />
              <Taps a={a} />
            </div>
            {a.s.headline.trim().length > 2 && <ReadAlong a={a} side />}
          </div>
        )}
      </div>
    </GoalHost>
  );
}

export function Workspace({ a }: { a: Articulation }) {
  const { s } = a;
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(s.headline);
  const [line, setLine] = useState<"shownBy" | "purpose" | null>(null);
  const [kinds, setKinds] = useState(false);
  const reading = useReading(editing ? text : "");
  const verdict = s.edit?.kind ?? "none";

  // Close the editor once a save, branch or change lands (each one logs).
  useEffect(() => setEditing(false), [s.log.length]);

  const header = (
    <div>
      {editing ? (
        <div className="py-1">
          <textarea
            // eslint-disable-next-line jsx-a11y/no-autofocus
            autoFocus
            rows={1}
            value={text}
            onChange={(e) => (setText(e.target.value), a.dispatch({ type: "editPreview", text: e.target.value }))}
            onKeyDown={(e) => e.key === "Escape" && (a.dispatch({ type: "editCancel" }), setEditing(false))}
            className="display block w-full max-w-3xl resize-none border-0 border-b-2 border-living bg-transparent px-0 pb-1 text-display leading-snug [field-sizing:content] outline-none"
          />
          <p className="mt-1.5 text-caption text-ink-faint" aria-live="polite">
            {reading
              ? "Reading…"
              : verdict === "none"
                ? "Edit freely. I’ll tell you if it changes what I plan for."
                : verdict === "rewording"
                  ? "Reads as the same outcome. Nothing to replan."
                  : verdict === "refinement"
                    ? "This changes what I’d plan for."
                    : "This sounds like a different outcome."}
          </p>
          {!reading && verdict !== "none" && <EditOutcome a={a} className="mt-2" />}
          {(reading || verdict === "none") && (
            <Button size="sm" variant="ghost" className="mt-2" onClick={() => (a.dispatch({ type: "editCancel" }), setEditing(false))}>
              Cancel
            </Button>
          )}
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h1 className="display text-display leading-tight font-medium">
            <button type="button" onClick={() => (setText(s.headline), setEditing(true))} className="text-left hover:text-living">
              {s.headline}
            </button>
          </h1>
          <KindChip a={a} />
          <button type="button" onClick={() => setKinds((k) => !k)} className="text-caption text-ink-faint underline-offset-2 hover:text-ink hover:underline">
            Change kind
          </button>
        </div>
      )}
      {kinds && !editing && <NearbyKinds a={a} onPicked={() => setKinds(false)} />}
      {!editing && (
        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-small text-ink-soft">
          <button type="button" className="hover:text-ink" onClick={() => setLine(line === "shownBy" ? null : "shownBy")}>
            Shown by: <span className="underline decoration-dotted underline-offset-2">{s.shownBy}</span>
          </button>
          <button type="button" className="hover:text-ink" onClick={() => setLine(line === "purpose" ? null : "purpose")}>
            Why: <span className="underline decoration-dotted underline-offset-2">{s.purposeCustom ?? PURPOSES.find((p) => p.id === s.purpose)?.label ?? "—"}</span>
          </button>
        </div>
      )}
      {line === "purpose" && !editing && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {PURPOSES.map((p) => (
            <button key={p.id} type="button" className={pill(s.purpose === p.id)} onClick={() => (a.dispatch({ type: "purpose", id: p.id }), setLine(null))}>
              {p.label}
            </button>
          ))}
          <span className="self-center text-caption text-ink-faint">Never changes the plan.</span>
        </div>
      )}
      {line === "shownBy" && !editing && (
        <form
          className="mt-2 flex max-w-xl gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const v = new FormData(e.currentTarget).get("sb") as string;
            if (v.trim()) a.dispatch({ type: "workspaceShownBy", text: v.trim() });
            setLine(null);
          }}
        >
          <input name="sb" defaultValue={s.shownBy ?? ""} className="min-w-0 flex-1 rounded-md border border-rule bg-paper-raised px-2.5 py-1.5 text-small" />
          <Button size="sm" variant="secondary">
            Use this
          </Button>
        </form>
      )}
      <span className="sr-only">{KIND_WORDS[s.kind ?? "create"]}</span>
    </div>
  );
  return <WorkspaceHost a={a} header={header} />;
}
