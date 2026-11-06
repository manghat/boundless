"use client";
/** A tapped concept on the whole map: its state, the outcomes it stands in, its height, any Stack or merge, its Facts and the reasoning through them. */
import { X } from "lucide-react";
import type { ConceptReasoning, WholeMap, WholeMapConcept } from "@/lib/learning/learner-map-read";
import { NutshellHead } from "@/components/map/nutshell-head";
import { STATE_COPY } from "@/components/map/visual-language";
import { depthCopy } from "./hues";
import { ChainLine } from "./reasoning";
import { SameIdeaOffers } from "./same-idea-card";

const SHOWN = 4;

export function ConceptCard({
  concept,
  reasoning,
  whole,
  hues,
  onSelect,
  onClose,
}: {
  concept: WholeMapConcept;
  reasoning: ConceptReasoning;
  whole: WholeMap;
  hues: Map<string, string>;
  onSelect: (conceptId: string) => void;
  onClose: () => void;
}) {
  const label = new Map(whole.outcomes.map((o) => [o.id, o.label]));
  const chains = (title: string, list: ConceptReasoning["restsOn"], more: string) =>
    list.length > 0 && (
      <div className="mt-4 border-t border-rule-soft pt-3">
        <p className="eyebrow">{title}</p>
        <ul className="mt-2 space-y-2">
          {list.slice(0, SHOWN).map((ch) => (
            <ChainLine key={ch.id} chain={ch} onSelect={onSelect} />
          ))}
        </ul>
        {list.length > SHOWN && <p className="mt-1.5 text-caption text-ink-faint">{more.replace("N", String(list.length - SHOWN))}</p>}
      </div>
    );
  return (
    <aside className="animate-rise" aria-label={`About ${concept.label}`}>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="eyebrow">{concept.outcomeIds.length > 1 ? `In ${concept.outcomeIds.length} outcomes` : "Concept"}</p>
          <h2 className="display mt-1 text-lead font-medium">{concept.label}</h2>
        </div>
        <button type="button" onClick={onClose} className="rounded-control p-1.5 text-ink-faint hover:bg-paper-sunk" aria-label="Close">
          <X className="size-4" aria-hidden />
        </button>
      </div>
      {(concept.nutshell || concept.canBringBack) && <NutshellHead conceptId={concept.id} read={concept} definition={concept.definition} />}
      <p className="mt-2 text-ui text-ink-soft">
        <span className="font-medium text-ink">{STATE_COPY[concept.state].label}.</span> {STATE_COPY[concept.state].gloss}
      </p>
      <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
        {concept.outcomeIds.map((o) => (
          <li key={o} className="inline-flex items-center gap-1.5 text-caption text-ink-soft">
            <span className="size-2 rounded-full" style={{ background: hues.get(o) }} aria-hidden />
            {label.get(o)}
          </li>
        ))}
      </ul>
      <p className="mt-2 text-small text-ink-soft">{depthCopy(concept.depth)}</p>
      <SameIdeaOffers label={concept.label} state={concept.state} offers={whole.sameIdea[concept.id] ?? []} onSelect={onSelect} />

      <div className="mt-4 border-t border-rule-soft pt-3">
        <p className="eyebrow">Facts under it</p>
        {reasoning.facts.length ? (
          <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-ui text-ink-soft">
            {reasoning.facts.map((f) => (
              <li key={f.id}>{f.statement}</li>
            ))}
          </ul>
        ) : (
          <p className="mt-1.5 text-small text-ink-faint">No Facts yet. They arrive as you watch, get taught or practise.</p>
        )}
      </div>
      {chains("Rests on", reasoning.restsOn, "and N more arguments")}
      {chains("Helps explain", reasoning.helpsExplain, "and N more")}
    </aside>
  );
}
