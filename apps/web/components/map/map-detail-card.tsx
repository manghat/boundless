"use client";
import { forwardRef } from "react";
import { X } from "lucide-react";
import type { MapNode, ProgressState } from "@/lib/learning/schemas";
import { cn } from "@/lib/cn";
import { StateGlyph } from "./state-glyph";
import { BLOOM_COPY, BLOOM_ORDER, coverageCopy, relationPhrase, ROLE_COPY, STATE_COPY } from "./visual-language";
import type { CleanEdge } from "./map-data";

export type Connection = { phrase: string; node: MapNode };

/** Everything the card says about one node, relative to the rest of the map. */
export function connectionsFor(nodeId: string, edges: CleanEdge[], byId: Map<string, MapNode>): Connection[] {
  const out: Connection[] = [];
  for (const e of edges) {
    if (e.from !== nodeId && e.to !== nodeId) continue;
    const selfIsFrom = e.from === nodeId;
    const other = byId.get(selfIsFrom ? e.to : e.from);
    if (other) out.push({ phrase: relationPhrase(e.type, selfIsFrom), node: other });
  }
  return out;
}

function BloomLadder({ level }: { level: MapNode["bloom"] }) {
  const at = BLOOM_ORDER.indexOf(level);
  return (
    <span className="flex items-end gap-[3px]" aria-hidden>
      {BLOOM_ORDER.map((b, i) => (
        <span
          key={b}
          className={cn("w-[5px] rounded-full", i <= at ? "bg-ink-soft" : "bg-ink-faint/30")}
          style={{ height: 5 + i * 2.2 }}
        />
      ))}
    </span>
  );
}

export const MapDetailCard = forwardRef<
  HTMLDivElement,
  {
    id: string;
    node: MapNode;
    state: ProgressState;
    isGap: boolean;
    /** Demonstrated and held up in a Follow-up Challenge. */
    heldUp?: boolean;
    /** An open Untangle is teaching this concept now. */
    inProgress?: boolean;
    connections: Connection[];
    pinned: boolean;
    onClose: () => void;
    onPick: (id: string) => void;
    states: Record<string, ProgressState>;
    /** Takes the place of the description: the learner's Nutshell, with Broadly's definition a tap below. */
    head?: React.ReactNode;
    extra?: React.ReactNode;
    className?: string;
    style?: React.CSSProperties;
    onPointerEnter?: () => void;
    onPointerLeave?: () => void;
  }
>(function MapDetailCard(
  { id, node, state, isGap, heldUp = false, inProgress = false, connections, pinned, onClose, onPick, states, head, extra, className, style, onPointerEnter, onPointerLeave },
  ref,
) {
  const cov = coverageCopy(node.coverage, isGap);
  const grouped = new Map<string, MapNode[]>();
  for (const c of connections) grouped.set(c.phrase, [...(grouped.get(c.phrase) ?? []), c.node]);

  return (
    <div
      ref={ref}
      id={id}
      role="region"
      aria-label={`${node.label} — details`}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
      style={style}
      className={cn("card p-3.5 shadow-[var(--shadow-float)]", className)}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="eyebrow">{ROLE_COPY[node.role]}</p>
        {pinned && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="-mr-1.5 -mt-1.5 grid size-8 place-items-center rounded-full text-ink-faint transition-colors hover:bg-paper-sunk hover:text-ink"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <h3 className="display mt-1 text-lead font-medium leading-snug">{node.label}</h3>
      {head ?? (node.description && <p className="mt-1 text-ui leading-relaxed text-ink-soft">{node.description}</p>)}

      <dl className="mt-3.5 divide-y divide-rule-soft border-t border-rule-soft text-body">
        <div className="flex items-start gap-3 py-2.5">
          <dt className="eyebrow w-[4.75rem] shrink-0 pt-0.5">Progress</dt>
          <dd className="min-w-0">
            <span className="flex items-center gap-1.5 font-medium">
              <StateGlyph state={state} gap={isGap} partial={node.coverage === "partial"} heldUp={heldUp} size={16} />
              {STATE_COPY[state].label}
              {heldUp && state === "demonstrated" && <span className="font-normal text-ink-soft">· held up</span>}
              {inProgress && <span className="font-normal text-living">· Untangle in progress</span>}
            </span>
            <span className="mt-0.5 block text-ui text-ink-faint">
              {heldUp && state === "demonstrated" ? "You've shown it, and it held up in a situation you hadn't seen." : STATE_COPY[state].gloss}
            </span>
          </dd>
        </div>
        <div className="flex items-start gap-3 py-2.5">
          <dt className="eyebrow w-[4.75rem] shrink-0 pt-0.5">Coverage</dt>
          <dd className="min-w-0">
            <span className="font-medium">{cov.label}</span>
            <span className="mt-0.5 block text-ui text-ink-faint">{cov.body}</span>
          </dd>
        </div>
        <div className="flex items-center gap-3 py-2.5">
          <dt className="eyebrow w-[4.75rem] shrink-0">Bloom lens</dt>
          <dd className="flex items-center gap-2">
            <BloomLadder level={node.bloom} />
            <span className="font-medium">{BLOOM_COPY[node.bloom]}</span>
          </dd>
        </div>
      </dl>

      {grouped.size > 0 && (
        <div className="mt-1 space-y-2.5 border-t border-rule-soft pt-3">
          {[...grouped].map(([phrase, list]) => (
            <div key={phrase}>
              <p className="eyebrow mb-1.5">{phrase}</p>
              <ul className="flex flex-wrap gap-1.5">
                {list.map((n) => (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => onPick(n.id)}
                      className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-rule bg-paper-raised py-1 pr-2.5 pl-1.5 text-ui text-ink-soft transition-colors hover:border-ink-faint hover:text-ink"
                    >
                      <StateGlyph state={states[n.id] ?? "not-yet"} size={14} />
                      <span className="truncate">{n.label}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      {extra && <div className="mt-3 border-t border-rule-soft pt-3">{extra}</div>}
    </div>
  );
});
