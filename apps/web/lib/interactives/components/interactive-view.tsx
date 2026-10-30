"use client";
/**
 * One interactive, whatever its kind: a card with its title, its caption, a
 * screen-reader description, and the widget. Render only a spec that has
 * passed `checkInteractive`.
 */
import { useId } from "react";
import { cn } from "@/lib/cn";
import type { Interactive } from "../schema";
import { FigureView } from "./figure";
import { PlotView } from "./plot";
import { SortOrMatchView } from "./sort-or-match";
import { StepperView } from "./stepper";

function Widget({ w }: { w: Interactive }) {
  switch (w.kind) {
    case "plot": return <PlotView plot={w} />;
    case "stepper": return <StepperView stepper={w} />;
    case "sortOrMatch": return <SortOrMatchView sortOrMatch={w} />;
    case "figure": return <FigureView figure={w} />;
  }
}

export function InteractiveView({ interactive: w, className }: { interactive: Interactive; className?: string }) {
  const descId = `${useId()}-desc`;
  return (
    <figure className={cn("card p-4", className)} aria-describedby={descId}>
      <figcaption className="mb-3">
        <div className="display text-lead text-ink">{w.title}</div>
        {"caption" in w && w.caption ? <p className="mt-1 text-ui text-ink-soft">{w.caption}</p> : null}
      </figcaption>
      <p id={descId} className="sr-only">
        {w.description}
      </p>
      <Widget w={w} />
    </figure>
  );
}
