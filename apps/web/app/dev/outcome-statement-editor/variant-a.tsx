"use client";
/**
 * PROTOTYPE — Variant A, "The reflection is the editor". The statement is one
 * tentative sentence ("Sounds like you want to ___, ___, and you'd know
 * because ___. Close?") whose parts are tappable slots. Tapping a slot opens
 * its options in a tray under the sentence. There is no separate form: the
 * reflection and the editor are the same thing. A drafted capability replaces
 * vague wording in the headline, with "keep my words" one tap away.
 */
import { useEffect, useState } from "react";
import { ChevronDown, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHead } from "@/components/ui/section-head";
import { cn } from "@/lib/cn";
import type { Articulation, Part } from "./articulation";
import { CANDIDATES, lowerFirst, PURPOSES, youVoice } from "./fixtures";
import { DeskHeading, DeskImport, GoalHost, PickerHost, WorkspaceHost } from "./hosts";
import { KindChip, PurposeTap, ShownByTap, StartingPoint } from "./parts";
import { CandidateMeta, EditOutcome, KindFirstRow, NearbyKinds } from "./shared";

export const name = "The reflection is the editor";

function Slot({ filled, active, onClick, children, placeholder }: { filled: boolean; active: boolean; onClick: () => void; children?: React.ReactNode; placeholder: string }) {
  return (
    // A span, not a button: buttons won't wrap inline with the sentence.
    <span
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), onClick())}
      className={cn(
        "cursor-pointer",
        "inline rounded-sm px-0.5 text-left decoration-2 underline-offset-[5px] transition-colors",
        filled ? "font-semibold text-ink underline decoration-living/50 hover:decoration-living" : "text-ink-faint italic underline decoration-dashed decoration-ink-faint/60",
        active && "bg-living-wash decoration-living",
        !filled && !active && "animate-pulse",
      )}
    >
      {filled ? children : placeholder}
      <ChevronDown className="ml-0.5 inline size-3.5 align-baseline opacity-50" aria-hidden />
    </span>
  );
}

/** The sentence with its tray. `open` follows the next empty slot in #140's order: purpose, then Shown By. */
function SentenceEditor({ a, capabilityEditable = true, lead = "Sounds like you want to" }: { a: Articulation; capabilityEditable?: boolean; lead?: string }) {
  const { s } = a;
  const next: Part | null = !a.purposeAnswered ? "purpose" : !s.shownBy ? "shownBy" : null;
  const [open, setOpen] = useState<Part | null>(next);
  // Follow the learner forward; "Not quite" reopens a specific slot.
  useEffect(() => setOpen(s.reopened ?? next), [next, s.reopened]);
  const shownByText = s.shownByOptions.find((o) => o.line === s.shownBy)?.text ?? s.shownBy;
  const purposeText = s.purposeCustom ? `because ${s.purposeCustom}` : PURPOSES.find((p) => p.id === s.purpose)?.phrase;
  const confirmed = s.reflection === "confirmed";
  const [keepWords, setKeepWords] = useState(false);
  const drafted = s.capability && s.headline && s.capability !== s.headline;

  return (
    <div>
      <p className="display text-lead leading-relaxed text-ink">
        {lead}{" "}
        {open === "capability" && capabilityEditable ? (
          <input
            // eslint-disable-next-line jsx-a11y/no-autofocus
            autoFocus
            value={s.headline}
            onChange={(e) => a.dispatch({ type: "headline", text: e.target.value })}
            onBlur={() => setOpen(next)}
            onKeyDown={(e) => e.key === "Enter" && setOpen(next)}
            className="w-full border-b-2 border-living bg-transparent font-semibold outline-none"
          />
        ) : (
          <Slot filled={Boolean(s.capability || s.headline)} active={open === "capability"} onClick={() => setOpen("capability")} placeholder="what you’ll be able to do">
            {lowerFirst(keepWords ? s.headline : s.capability || s.headline)}
          </Slot>
        )}
        ,{" "}
        <Slot filled={Boolean(purposeText) || s.purposeSkipped} active={open === "purpose"} onClick={() => setOpen(open === "purpose" ? null : "purpose")} placeholder="for what">
          {purposeText ?? "for no reason in particular"}
        </Slot>
        , and you’d know because{" "}
        <Slot filled={Boolean(s.shownBy)} active={open === "shownBy"} onClick={() => setOpen(open === "shownBy" ? null : "shownBy")} placeholder="how you’d show it">
          {shownByText ? youVoice(shownByText) : ""}
        </Slot>
        . {!confirmed && <span className="text-ink-soft">Close?</span>}
      </p>

      {drafted && s.source === "goal" && (
        <p className="mt-1 text-caption text-ink-faint">
          You wrote “{s.headline}”.{" "}
          <button type="button" className="underline underline-offset-2 hover:text-ink" onClick={() => setKeepWords((k) => !k)}>
            {keepWords ? "Use the drafted wording" : "Keep my words as the headline"}
          </button>
        </p>
      )}

      <div className="mt-3 empty:hidden">
        {open === "purpose" && <PurposeTap a={a} legend={<span className="text-small text-ink-soft">What’s it for?</span>} />}
        {open === "shownBy" && <ShownByTap a={a} legend={<span className="text-small text-ink-soft">How would you know you’ve got it?</span>} />}
        {open === "capability" && !capabilityEditable && s.source === "candidate" && (
          <p className="text-small text-ink-soft">Pick a different option above, or rewrite this one in your words.</p>
        )}
      </div>

      {!confirmed && s.shownBy && (
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
          <StartingPoint a={a} compact />
        </div>
      )}
      {!confirmed && <SentenceButtons a={a} />}
      {confirmed && <Result a={a} />}
    </div>
  );
}

function SentenceButtons({ a }: { a: Articulation }) {
  const { s } = a;
  if (a.tension && !s.followUpUsed && s.kind && s.shownByKind)
    return (
      <div className="mt-4 rounded-md bg-paper-sunk/60 p-3 text-small">
        <p className="text-ink-soft">That last part sounds less like what you picked. Which is closer?</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <Button size="sm" variant="secondary" onClick={() => a.dispatch({ type: "keepKind" })}>
            Keep my kind, redraft the proof
          </Button>
          <Button size="sm" variant="secondary" onClick={() => a.dispatch({ type: "switchKind" })}>
            Switch the kind
          </Button>
        </div>
      </div>
    );
  if (s.reflection === "which-part")
    return (
      <p className="mt-4 text-small text-ink-soft">
        Which part’s off? <span className="text-ink">Tap it in the sentence.</span>
      </p>
    );
  return (
    <div className="mt-4 grid max-w-sm grid-cols-2 gap-2">
      <Button size="sm" aria-disabled={!a.canConfirm} className={cn(!a.canConfirm && "opacity-45")} onClick={() => a.canConfirm && a.dispatch({ type: "confirm" })}>
        That’s it
      </Button>
      <Button size="sm" variant="secondary" aria-disabled={s.followUpUsed} className={cn(s.followUpUsed && "opacity-45")} onClick={() => !s.followUpUsed && a.dispatch({ type: "notQuite" })}>
        Not quite
      </Button>
    </div>
  );
}

/** After confirming: the #138 rendering. Headline (capability), quieter Shown By line, kind chip. */
function Result({ a }: { a: Articulation }) {
  return (
    <div className="mt-4 border-t border-rule-soft pt-3">
      <p className="eyebrow">Your outcome</p>
      <p className="display mt-1 text-lead font-medium">{a.s.capability}</p>
      <p className="mt-0.5 text-small text-ink-soft">Shown by: {a.s.shownBy}</p>
      <KindChip a={a} className="mt-2" />
    </div>
  );
}

export function Picker({ a }: { a: Articulation }) {
  const { s } = a;
  return (
    <PickerHost a={a}>
      <SectionHead label="What you could do" title="Which of these would you like to be able to do?" lede="Offers, not assignments." className="mb-3" />
      <ul className="divide-y divide-rule-soft border-y border-rule-soft">
        {CANDIDATES.map((c) => (
          <li key={c.id} className={cn(s.candidateId === c.id && "bg-living-wash/40")}>
            <button type="button" onClick={() => a.dispatch({ type: "pickCandidate", candidate: c })} className="block w-full px-2 py-3 text-left hover:bg-paper-sunk/60">
              <span className="display block text-body leading-snug font-medium">{c.label}</span>
              <CandidateMeta c={c} />
            </button>
            {s.candidateId === c.id && (
              <div className="px-2 pb-4">
                <SentenceEditor a={a} />
              </div>
            )}
          </li>
        ))}
        <li className={cn(s.source === "own-words" && "bg-living-wash/40")}>
          <button type="button" onClick={() => a.dispatch({ type: "ownWords" })} className="block w-full px-2 py-3 text-left hover:bg-paper-sunk/60">
            <span className="display-italic block text-body">Something else, in my own words</span>
          </button>
          {s.source === "own-words" && (
            <div className="px-2 pb-4">
              <SentenceEditor a={a} />
            </div>
          )}
        </li>
      </ul>
      <KindFirstRow a={a} className="mt-4" />
      {s.source === "kind-first" && (
        <div className="mt-3 rounded-lg bg-living-wash/40 p-3">
          <SentenceEditor a={a} />
        </div>
      )}
    </PickerHost>
  );
}

export function Goal({ a }: { a: Articulation }) {
  const { s } = a;
  const [goal, setGoal] = useState("");
  const started = s.source === "goal" && s.headline;
  return (
    <GoalHost a={a}>
      <div className="max-w-2xl">
        <DeskHeading />
        <div className="mt-4">
          <DeskImport />
        </div>
        <form
          className="mt-6"
          onSubmit={(e) => {
            e.preventDefault();
            if (goal.trim().length > 2) a.dispatch({ type: "headline", text: goal.trim() });
          }}
        >
          <p className="display text-lead leading-relaxed text-ink-soft">
            No video yet? Finish the sentence:{" "}
            <span className="whitespace-nowrap text-ink">I want to be able to</span>{" "}
            <input
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="learn React"
              className="w-64 max-w-full border-b-2 border-dashed border-ink-faint bg-transparent text-ink outline-none placeholder:text-ink-faint/70 focus:border-living"
            />
            {goal.trim().length > 2 && !started && (
              <Button type="submit" size="sm" className="ml-2 align-middle">
                Go
              </Button>
            )}
          </p>
        </form>
        {!started && <KindFirstRow a={a} disabled={goal.trim().length < 3} className="mt-3" label="Or say what you want to do with it" />}
        {started && (
          <div className="mt-6 rounded-xl border border-rule-soft bg-paper-raised p-4">
            <SentenceEditor a={a} capabilityEditable />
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
  const [reviewing, setReviewing] = useState(false);
  const [kinds, setKinds] = useState(false);
  const [slot, setSlot] = useState<"shownBy" | "purpose" | null>(null);

  const header = editing ? (
    <div className="py-1">
      <p className="display text-lead leading-relaxed">
        You want to{" "}
        <input
          // eslint-disable-next-line jsx-a11y/no-autofocus
          autoFocus
          value={text}
          onChange={(e) => (setText(e.target.value), setReviewing(false), a.dispatch({ type: "editPreview", text: e.target.value }))}
          className="w-full max-w-2xl border-b-2 border-living bg-transparent font-semibold outline-none"
        />
      </p>
      <p className="display mt-1 text-body leading-relaxed text-ink-soft">
        <Slot filled active={slot === "purpose"} onClick={() => setSlot(slot === "purpose" ? null : "purpose")} placeholder="">
          {a.purposePhrase}
        </Slot>
        , and you’d know because{" "}
        <Slot filled active={slot === "shownBy"} onClick={() => setSlot(slot === "shownBy" ? null : "shownBy")} placeholder="">
          {s.shownBy}
        </Slot>
        .
      </p>
      {slot === "purpose" && <PurposeTap a={a} className="mt-2" legend={<span className="text-small text-ink-soft">What’s it for? Changing this never touches the plan.</span>} />}
      {slot === "shownBy" && (
        <form
          className="mt-2 flex max-w-xl gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const v = new FormData(e.currentTarget).get("sb") as string;
            if (v.trim()) a.dispatch({ type: "workspaceShownBy", text: v.trim() });
            setSlot(null);
          }}
        >
          <input name="sb" defaultValue={s.shownBy ?? ""} className="min-w-0 flex-1 rounded-md border border-rule bg-paper-raised px-2.5 py-1.5 text-small" />
          <Button size="sm" variant="secondary">
            Use this
          </Button>
        </form>
      )}
      {!reviewing ? (
        <div className="mt-3 flex gap-2">
          <Button size="sm" onClick={() => (s.edit && s.edit.kind !== "none" ? setReviewing(true) : setEditing(false))}>
            Done
          </Button>
          <Button size="sm" variant="ghost" onClick={() => (a.dispatch({ type: "editCancel" }), setEditing(false))}>
            Cancel
          </Button>
        </div>
      ) : (
        <EditOutcome a={a} className="mt-3" />
      )}
      {reviewing && !s.edit && <AutoClose onClose={() => (setEditing(false), setReviewing(false))} />}
    </div>
  ) : (
    <div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h1 className="display text-display leading-tight font-medium">
          <button type="button" onClick={() => (setText(s.headline), setEditing(true))} className="text-left hover:text-living">
            {s.headline}
          </button>
        </h1>
        <button type="button" aria-label="Refine" onClick={() => (setText(s.headline), setEditing(true))} className="text-ink-faint hover:text-ink">
          <Pencil className="size-3.5" />
        </button>
        <KindChip a={a} />
        <button type="button" onClick={() => setKinds((k) => !k)} className="text-caption text-ink-faint underline-offset-2 hover:text-ink hover:underline">
          Change kind
        </button>
      </div>
      <p className="mt-0.5 text-small text-ink-soft">Shown by: {s.shownBy}</p>
      {kinds && (
        <div className="mt-2">
          <NearbyKinds a={a} onPicked={() => setKinds(false)} />
        </div>
      )}
    </div>
  );
  return <WorkspaceHost a={a} header={header} />;
}

function AutoClose({ onClose }: { onClose: () => void }) {
  useEffect(onClose, [onClose]);
  return null;
}
