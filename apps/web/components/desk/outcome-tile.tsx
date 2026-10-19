import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Attachment, Outcome, Resource } from "@/lib/db";
import { deriveNodeStates } from "@/lib/learning/map";
import type { ProgressState } from "@/lib/learning/schemas";
import { LivingMap } from "@/components/map/living-map";
import { thumbnailFor, timeAgo } from "./format";

export type OutcomeWithResources = Outcome & { resources: Resource[]; attachments: Attachment[] };

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** Progress described as movement, never a score. */
function describeProgress(states: Record<string, ProgressState>, nodeCount: number): string {
  if (!nodeCount) return "The map is still being drawn";
  const counts = { demonstrated: 0, engaged: 0 };
  for (const s of Object.values(states)) {
    if (s === "demonstrated") counts.demonstrated++;
    else if (s === "engaged") counts.engaged++;
  }
  const parts: string[] = [];
  if (counts.demonstrated) parts.push(`${counts.demonstrated} demonstrated`);
  if (counts.engaged) parts.push(`${counts.engaged} engaged`);
  const head = plural(nodeCount, "concept");
  return parts.length ? `${head} · ${parts.join(", ")}` : `${head} · all still ahead of you`;
}

export function OutcomeTile({ outcome, index }: { outcome: OutcomeWithResources; index: number }) {
  const states = deriveNodeStates({
    nodes: outcome.mapNodes,
    progress: outcome.progress,
    attachments: outcome.attachments.map((a) => ({
      plan: a.plan,
      coverage: a.coverage,
      segments: outcome.resources.find((r) => r.id === a.resourceId)?.understanding?.segments ?? [],
    })),
  });
  const gapNodeIds = outcome.mapNodes.filter((n) => n.role !== "goal" && n.coverage === "not-covered").map((n) => n.id);
  const hasMap = outcome.mapNodes.length > 0;
  const shown = outcome.resources.slice(0, 3);

  return (
    <li style={{ animation: "var(--animate-rise)", animationDelay: `${120 + index * 80}ms` }}>
      <Link
        href={`/o/${outcome.id}`}
        className="card group/tile flex h-full flex-col overflow-hidden transition-[transform,box-shadow] duration-500 ease-[var(--ease-out-soft)] hover:-translate-y-1 hover:shadow-[var(--shadow-float)] focus-visible:-translate-y-1 focus-visible:shadow-[var(--shadow-float)]"
      >
        <div className="relative h-40 overflow-hidden bg-paper-sunk">
          {hasMap ? (
            <div className="size-full transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover/tile:scale-[1.04]">
              <LivingMap variant="mini" nodes={outcome.mapNodes} edges={outcome.mapEdges} states={states} gapNodeIds={gapNodeIds} className="size-full" />
            </div>
          ) : (
            <EmptyMap />
          )}
          <span className="absolute top-3 right-3 grid size-8 place-items-center rounded-full bg-paper-raised/90 text-ink-faint opacity-0 shadow-[var(--shadow-lift)] transition-all duration-300 group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100">
            <ArrowUpRight className="size-4" aria-hidden />
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-3 p-5">
          <h3 className="display text-[1.375rem] leading-[1.15] font-medium text-balance">{outcome.label}</h3>
          <p className="text-[0.8125rem] text-ink-soft">{describeProgress(states, outcome.mapNodes.length)}</p>
          <div className="mt-auto flex items-center gap-3 pt-2">
            <span className="flex -space-x-2" aria-hidden>
              {shown.map((r) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={r.id} src={r.thumbnailUrl ?? thumbnailFor(r.externalId)} alt="" className="size-6 rounded-full object-cover ring-2 ring-paper-raised" />
              ))}
            </span>
            <span className="min-w-0 truncate text-xs text-ink-faint">
              {plural(outcome.resources.length, "resource")} · {timeAgo(outcome.updatedAt)}
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}

/** Before the first plan arrives: a quiet, breathing sketch of a map to come. */
function EmptyMap() {
  return (
    <svg viewBox="0 0 200 120" className="size-full text-ink-faint" aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 4" opacity="0.5">
        <path d="M100 60 L56 34 M100 60 L148 40 M100 60 L70 92 M100 60 L142 90" />
      </g>
      <g fill="none" stroke="currentColor" strokeWidth="1.25" strokeDasharray="2 3" opacity="0.7">
        {[[56, 34], [148, 40], [70, 92], [142, 90]].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="6" />
        ))}
      </g>
      <circle cx="100" cy="60" r="9" className="animate-breathe fill-living/25 stroke-living" strokeWidth="1.5" style={{ transformOrigin: "100px 60px" }} />
    </svg>
  );
}
