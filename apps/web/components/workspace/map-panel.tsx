"use client";
/**
 * The Living Map as the main pane of the workspace, with a legend that
 * explains the glyphs in words and a calm placeholder while the first nodes
 * are still on their way.
 */
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { LivingMap, type LivingMapProps } from "@/components/map/living-map";
import { ConstellationSketch, Pulse } from "./ui";

export function MapPanel({
  map,
  working,
  stageLabel,
  hasAttachments,
  className,
}: {
  map: Pick<LivingMapProps, "nodes" | "edges" | "states" | "highlight" | "celebrate" | "gapNodeIds" | "heldUpIds" | "selectedId" | "onSelect">;
  working: boolean;
  stageLabel: string | null;
  hasAttachments: boolean;
  className?: string;
}) {
  const { nodes } = map;
  const gaps = map.gapNodeIds?.length ?? 0;
  const ideas = nodes.length;
  const fill = useIsWide();

  return (
    <section aria-labelledby="map-title" className={cn("flex flex-col animate-rise", className)}>
      <h2 id="map-title" className="sr-only">
        Your learning map
      </h2>
      <div className="mb-2 flex items-center gap-3">
        <p className="eyebrow shrink-0">Living map</p>
        <span aria-hidden className="h-px flex-1 bg-rule-soft" />
        <p className="shrink-0 font-mono text-[0.6875rem] text-ink-faint" aria-live="polite">
          {ideas > 0
            ? `${ideas} ${ideas === 1 ? "idea" : "ideas"}${gaps ? ` · ${gaps} open` : ""}`
            : working
              ? "gathering…"
              : "nothing drawn yet"}
        </p>
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col">
        {ideas > 0 ? (
          <LivingMap
            variant="full"
            fill={fill}
            details={!fill}
            nodes={map.nodes}
            edges={map.edges}
            states={map.states}
            highlight={map.highlight}
            celebrate={map.celebrate}
            gapNodeIds={map.gapNodeIds}
            heldUpIds={map.heldUpIds}
            growing={working}
            selectedId={map.selectedId}
            onSelect={map.onSelect}
            className={cn("w-full", fill && "min-h-0 flex-1")}
          />
        ) : (
          <div className="grid min-h-[20rem] flex-1 place-items-center rounded-[var(--radius-card)] border border-dashed border-rule px-6 text-center">
            <div className="flex max-w-xs flex-col items-center">
              <ConstellationSketch className="w-40 max-w-full" />
              <p className="display mt-3 text-[1rem]">{working ? "Sketching your map…" : "Your map starts here."}</p>
              <p className="mt-1 text-[0.8125rem] leading-relaxed text-ink-soft">
                {working
                  ? "Ideas appear as Broadly works out what this outcome is made of."
                  : hasAttachments
                    ? "Once a plan finishes, the ideas behind your outcome settle into place."
                    : "Attach a resource and the ideas behind your outcome take shape here."}
              </p>
            </div>
          </div>
        )}

        {working && ideas > 0 ? (
          <div className="pointer-events-none absolute left-2 top-2 inline-flex items-center gap-2 rounded-md bg-paper-raised/90 px-2.5 py-1 text-[0.6875rem] text-ink-soft ring-1 ring-rule-soft">
            <Pulse />
            {stageLabel ?? "Growing"}…
          </div>
        ) : null}
      </div>
    </section>
  );
}

/** The map fills its pane only when the workspace is laid out as panes. */
function useIsWide() {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return wide;
}
