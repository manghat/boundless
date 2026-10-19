"use client";
/**
 * CONTRACT STUB — owned by the Living Map agent, who replaces the body.
 * The props interface is shared: other slices code against it. Do not
 * change existing prop names/semantics; adding optional props is fine.
 */
import type { MapEdge, MapNode, ProgressState } from "@/lib/learning/schemas";

export type LivingMapProps = {
  nodes: MapNode[];
  edges: MapEdge[];
  /** Derived progress state per node id (see deriveNodeStates in lib/learning/map.ts). */
  states: Record<string, ProgressState>;
  /** "full" = interactive hero map; "mini" = small, non-interactive tile/thumbnail. */
  variant?: "full" | "mini";
  /** Node ids to softly highlight, e.g. concepts taught in the segment being watched. */
  highlight?: string[];
  /** Node ids that just changed state — play the "growth" animation once. */
  celebrate?: string[];
  /** Node ids that are learning gaps (rendered with the dusk gap treatment). */
  gapNodeIds?: string[];
  selectedId?: string | null;
  onSelect?: (nodeId: string | null) => void;
  className?: string;
};

export function LivingMap({ nodes, variant = "full", className }: LivingMapProps) {
  return (
    <div className={className} data-variant={variant}>
      <ul className="flex flex-wrap gap-2 text-xs text-ink-faint">
        {nodes.map((n) => (
          <li key={n.id} className="rounded-full border border-rule px-2 py-0.5">{n.label}</li>
        ))}
      </ul>
    </div>
  );
}
