"use client";
/**
 * The Living Map as the hero of the workspace: framed on a tonal band, with a
 * legend that explains the glyphs in words and a calm placeholder while the
 * first nodes are still on their way.
 */
import { LivingMap, type LivingMapProps } from "@/components/map/living-map";
import { ConstellationSketch, Pulse } from "./ui";

export function MapPanel({
  map,
  working,
  stageLabel,
  hasAttachments,
}: {
  map: Pick<LivingMapProps, "nodes" | "edges" | "states" | "highlight" | "celebrate" | "gapNodeIds" | "selectedId" | "onSelect">;
  working: boolean;
  stageLabel: string | null;
  hasAttachments: boolean;
}) {
  const { nodes } = map;
  const gaps = map.gapNodeIds?.length ?? 0;
  const ideas = nodes.length;

  return (
    <section aria-labelledby="map-title" className="animate-rise [animation-delay:120ms]">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
        <div>
          <p className="eyebrow">Your living map</p>
          <h2 id="map-title" className="sr-only">
            Your learning map
          </h2>
        </div>
        <p className="text-[0.8125rem] text-ink-faint" aria-live="polite">
          {ideas > 0
            ? `${ideas} ${ideas === 1 ? "idea" : "ideas"}${gaps ? ` · ${gaps} still open` : ""}`
            : working
              ? "Gathering the first ideas…"
              : "Nothing drawn yet"}
        </p>
      </div>

      <div className="relative overflow-hidden rounded-[2rem] bg-paper-sunk ring-1 ring-rule-soft">
        <div className={ideas > 0 ? "relative w-full" : "relative h-[min(68vh,38rem)] min-h-[22rem] w-full"}>
          {ideas > 0 ? (
            <LivingMap
              variant="full"
              nodes={map.nodes}
              edges={map.edges}
              states={map.states}
              highlight={map.highlight}
              celebrate={map.celebrate}
              gapNodeIds={map.gapNodeIds}
              selectedId={map.selectedId}
              onSelect={map.onSelect}
              className="w-full"
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center px-6 text-center">
              <div className="flex max-w-xs flex-col items-center">
                <ConstellationSketch className="w-56 max-w-full" />
                <p className="display mt-4 text-xl">{working ? "Sketching your map…" : "Your map starts here."}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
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
            <div className="pointer-events-none absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-paper-raised/90 px-3 py-1.5 text-xs text-ink-soft shadow-[var(--shadow-lift)] ring-1 ring-rule-soft">
              <Pulse />
              {stageLabel ?? "Growing"}…
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
