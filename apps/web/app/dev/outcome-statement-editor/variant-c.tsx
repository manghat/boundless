"use client";
/**
 * PROTOTYPE — Variant C, "One question at a time". After the capability is
 * chosen, one question card asks one thing; each answer folds into a growing
 * "so far" stack above it, which is tappable to reopen. The reflection is the
 * last card. In the workspace, the statement opens as a parts sheet: one row
 * per part (your words, what I plan for, Shown By, why, kind), each editable
 * on its own.
 */
import { useEffect, useState } from "react";
import { ArrowRight, Check, Pencil } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Button } from "@/components/ui/button";
import { SectionHead } from "@/components/ui/section-head";
import { cn } from "@/lib/cn";
import type { Articulation } from "./articulation";
import { CANDIDATES, KIND_WORDS, PURPOSES } from "./fixtures";
import { DeskHeading, DeskImport, GoalHost, PickerHost, WorkspaceHost } from "./hosts";
import { KindChip, PurposeTap, Reflection, ShownByTap, StartingPoint } from "./parts";
import { CandidateMeta, EditOutcome, KindFirstRow, NearbyKinds } from "./shared";

export const name = "One question at a time";

type Step = "capability" | "purpose" | "shownBy" | "reflect";

function currentStep(a: Articulation): Step {
  const { s } = a;
  if (s.reopened === "capability" || (!s.capability && !s.headline)) return "capability";
  if (s.reopened === "purpose" || !a.purposeAnswered) return "purpose";
  if (s.reopened === "shownBy" || !s.shownBy) return "shownBy";
  return "reflect";
}

function SoFar({ a, onReopen }: { a: Articulation; onReopen: (step: Step) => void }) {
  const { s } = a;
  const rows: [Step, string, string | null][] = [
    ["capability", "You want to", s.capability || s.headline || null],
    ["purpose", "Why", s.purposeCustom ?? (s.purposeSkipped ? "No particular reason" : PURPOSES.find((p) => p.id === s.purpose)?.label ?? null)],
    ["shownBy", "Shown by", s.shownBy],
  ];
  return (
    <ol className="space-y-1">
      {rows
        .filter(([, , v]) => v)
        .map(([step, label, v]) => (
          <li key={step}>
            <button type="button" onClick={() => onReopen(step)} className="group flex w-full items-baseline gap-2 rounded-md px-2 py-1 text-left text-small hover:bg-paper-sunk/70">
              <Check className="size-3 shrink-0 translate-y-0.5 text-living" strokeWidth={3} />
              <span className="w-16 shrink-0 text-ink-faint">{label}</span>
              <span className="min-w-0 flex-1 text-ink">{v}</span>
              <Pencil className="size-3 shrink-0 text-ink-faint opacity-0 group-hover:opacity-100" />
            </button>
          </li>
        ))}
    </ol>
  );
}

function Stepper({ a, capability }: { a: Articulation; capability?: React.ReactNode }) {
  const reduce = useReducedMotion();
  const [forced, setForced] = useState<Step | null>(null);
  const natural = currentStep(a);
  const step = forced && natural !== "capability" ? forced : natural;
  // A real answer moves you on.
  useEffect(() => setForced(null), [a.s.purpose, a.s.purposeCustom, a.s.purposeSkipped, a.s.shownBy, a.s.capability]);
  const before = (["purpose", "shownBy"] as Step[]).indexOf(step);

  return (
    <div className="space-y-3">
      <SoFar a={a} onReopen={(st) => (st === "capability" ? a.dispatch({ type: "reopen", part: "capability" }) : setForced(st))} />
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={step}
          initial={reduce ? false : { opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, x: -18 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-xl border border-rule bg-paper-raised p-4 shadow-[var(--shadow-float)]"
        >
          {before >= 0 && <p className="mb-2 font-mono text-caption text-ink-faint">{before + 1} of 2 before the draft</p>}
          {step === "capability" && capability}
          {step === "purpose" && <PurposeTap a={a} legend={<span className="display text-lead">Why this one?</span>} />}
          {step === "shownBy" && <ShownByTap a={a} legend={<span className="display text-lead">How would you know you’ve got it?</span>} />}
          {step === "reflect" && (
            <div className="space-y-3">
              <Reflection a={a} className="border-0 bg-transparent p-0" />
              {a.s.reflection !== "confirmed" && <StartingPoint a={a} compact />}
              {a.s.kind && <KindChip a={a} />}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function Picker({ a }: { a: Articulation }) {
  const { s } = a;
  const choosing = !s.source || s.reopened === "capability";
  return (
    <PickerHost a={a}>
      <SectionHead label="What you could do" title="Which of these would you like to be able to do?" className="mb-3" />
      {choosing ? (
        <>
          <ul className="divide-y divide-rule-soft border-y border-rule-soft">
            {CANDIDATES.map((c) => (
              <li key={c.id}>
                <button type="button" onClick={() => a.dispatch({ type: "pickCandidate", candidate: c })} className="block w-full px-2 py-3 text-left hover:bg-paper-sunk/60">
                  <span className="display block text-body leading-snug font-medium">{c.label}</span>
                  <CandidateMeta c={c} />
                </button>
              </li>
            ))}
            <li>
              <OwnWords a={a} />
            </li>
          </ul>
          <KindFirstRow a={a} className="mt-4" />
        </>
      ) : (
        <Stepper a={a} />
      )}
    </PickerHost>
  );
}

function OwnWords({ a, placeholder = "…explain backprop to my study group" }: { a: Articulation; placeholder?: string }) {
  const [text, setText] = useState("");
  return (
    <form
      className="px-2 py-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (text.trim().length < 3) return;
        a.dispatch({ type: "ownWords" });
        a.dispatch({ type: "headline", text: text.trim() });
      }}
    >
      <label className="display-italic block text-body" htmlFor="c-own">
        Something else, in my own words
      </label>
      <div className="mt-1.5 flex gap-2">
        <input id="c-own" value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} className="min-w-0 flex-1 rounded-md border border-rule bg-paper-raised px-2.5 py-1.5 text-small" />
        <Button size="sm" variant="secondary" disabled={text.trim().length < 3}>
          Next
        </Button>
      </div>
    </form>
  );
}

export function Goal({ a }: { a: Articulation }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const started = a.s.source !== null && a.s.reopened !== "capability";
  return (
    <GoalHost a={a}>
      <div className="max-w-2xl">
        <DeskHeading />
        <div className="mt-4">
          <DeskImport />
        </div>
        {!open ? (
          <button type="button" onClick={() => setOpen(true)} className="mt-3 inline-flex items-center gap-1.5 text-ui text-ink-soft hover:text-ink">
            No video yet? Start from what you want to be able to do <ArrowRight className="size-3.5" />
          </button>
        ) : (
          <div className="mt-6">
            {started ? (
              <Stepper a={a} />
            ) : (
              <div className="rounded-xl border border-rule bg-paper-raised p-4 shadow-[var(--shadow-float)]">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (text.trim().length > 2) a.dispatch({ type: "headline", text: text.trim() });
                  }}
                >
                  <label htmlFor="c-goal" className="display text-lead">
                    What do you want to be able to do?
                  </label>
                  <div className="mt-2 flex gap-2">
                    <input
                      id="c-goal"
                      // eslint-disable-next-line jsx-a11y/no-autofocus
                      autoFocus
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                      placeholder="learn React"
                      className="min-w-0 flex-1 rounded-md border border-rule bg-paper px-3 py-2 text-body"
                    />
                    <Button disabled={text.trim().length < 3}>Next</Button>
                  </div>
                </form>
                <KindFirstRow
                  a={{ ...a, dispatch: (act) => (a.dispatch({ type: "headline", text: text.trim() }), a.dispatch(act)) }}
                  disabled={text.trim().length < 3}
                  className="mt-3"
                  label="Or say what you want to do with it"
                />
              </div>
            )}
          </div>
        )}
      </div>
    </GoalHost>
  );
}

type Row = "headline" | "shownBy" | "purpose" | "kind";

export function Workspace({ a }: { a: Articulation }) {
  const { s } = a;
  const [sheet, setSheet] = useState(false);
  const [row, setRow] = useState<Row | null>(null);
  const [text, setText] = useState(s.headline);
  // Close the row once a change lands.
  useEffect(() => setRow(null), [s.log.length]);

  const header = (
    <div className="relative">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <h1 className="display text-display leading-tight font-medium">
          <button type="button" onClick={() => setSheet((o) => !o)} className="text-left hover:text-living">
            {s.headline}
          </button>
        </h1>
        <button type="button" onClick={() => setSheet((o) => !o)} className="inline-flex h-6 items-center gap-1 rounded-full border border-rule-soft px-2 text-caption text-ink-soft hover:text-ink">
          <Pencil className="size-3" /> The parts
        </button>
      </div>
      {sheet && (
        <div className="card absolute top-full left-0 z-30 mt-2 w-[min(40rem,calc(100vw-2rem))] p-4 shadow-[var(--shadow-float)]">
          <p className="eyebrow">Your outcome, part by part</p>
          <dl className="mt-2 divide-y divide-rule-soft text-small">
            <SheetRow label="In your words" hint="Rewording never changes the plan." onEdit={() => (setText(s.headline), setRow("headline"))}>
              {row === "headline" ? (
                <div>
                  <input
                    // eslint-disable-next-line jsx-a11y/no-autofocus
                    autoFocus
                    value={text}
                    onChange={(e) => (setText(e.target.value), a.dispatch({ type: "editPreview", text: e.target.value }))}
                    className="w-full rounded-md border border-living bg-paper-raised px-2 py-1.5 text-body"
                  />
                  <EditOutcome a={a} className="mt-2" />
                </div>
              ) : (
                <span className="display text-body">{s.headline}</span>
              )}
            </SheetRow>
            <SheetRow label="What I plan for" hint="Broadly works this out from your words.">
              {s.capability}
            </SheetRow>
            <SheetRow label="Shown by" hint="Changing this refreshes the plan when you’re ready." onEdit={() => setRow("shownBy")}>
              {row === "shownBy" ? (
                <form
                  className="flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const v = new FormData(e.currentTarget).get("sb") as string;
                    if (v.trim()) a.dispatch({ type: "workspaceShownBy", text: v.trim() });
                  }}
                >
                  <input name="sb" defaultValue={s.shownBy ?? ""} className="min-w-0 flex-1 rounded-md border border-living bg-paper-raised px-2 py-1.5" />
                  <Button size="sm">Save</Button>
                </form>
              ) : (
                s.shownBy
              )}
            </SheetRow>
            <SheetRow label="Why" hint="Only yours. Never changes the plan." onEdit={() => setRow("purpose")}>
              {row === "purpose" ? <PurposeTap a={a} /> : (s.purposeCustom ?? PURPOSES.find((p) => p.id === s.purpose)?.label ?? "—")}
            </SheetRow>
            <SheetRow label="Kind" hint="Changing it redrafts the rest for you to confirm." onEdit={() => setRow("kind")}>
              {row === "kind" ? <NearbyKinds a={a} /> : <KindChip a={a} />}
            </SheetRow>
          </dl>
          <div className="mt-3 flex justify-end">
            <Button size="sm" variant="ghost" onClick={() => (a.dispatch({ type: "editCancel" }), setSheet(false), setRow(null))}>
              Close
            </Button>
          </div>
        </div>
      )}
      <p className="mt-0.5 text-small text-ink-soft">
        {s.kind ? `${KIND_WORDS[s.kind]} · ` : ""}Shown by: {s.shownBy}
      </p>
    </div>
  );
  return <WorkspaceHost a={a} header={header} />;
}

function SheetRow({ label, hint, onEdit, children }: { label: string; hint: string; onEdit?: () => void; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[7.5rem_1fr_auto] items-start gap-3 py-2.5">
      <dt>
        <span className="text-ink">{label}</span>
        <span className="mt-0.5 block text-caption leading-snug text-ink-faint">{hint}</span>
      </dt>
      <dd className={cn("min-w-0 text-ink")}>{children}</dd>
      {onEdit ? (
        <button type="button" onClick={onEdit} className="text-caption text-ink-faint hover:text-ink">
          Edit
        </button>
      ) : (
        <span />
      )}
    </div>
  );
}
