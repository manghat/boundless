import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Attachment, Outcome, Resource } from "@/lib/db";
import { deriveNodeStates } from "@/lib/learning/map";
import type { ProgressState } from "@/lib/learning/schemas";
import { LivingMap } from "@/components/map/living-map";
import type { UntangleContinue } from "@/components/untangle/view-model";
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

/** With an Untangle still open, the tile leads straight back to it: "Continue · stop". */
export function OutcomeTile({ outcome, index, untangle = null }: { outcome: OutcomeWithResources; index: number; untangle?: UntangleContinue | null }) {
  const states = deriveNodeStates({ nodes: outcome.mapNodes, progress: outcome.progress });
  const gapNodeIds = outcome.mapNodes.filter((n) => n.role !== "goal" && n.coverage === "not-covered").map((n) => n.id);
  const hasMap = outcome.mapNodes.length > 0;
  const shown = outcome.resources.slice(0, 3);

  return (
    <li style={{ animation: "var(--animate-rise)", animationDelay: `${120 + index * 80}ms` }}>
      <Link
        href={untangle?.href ?? `/o/${outcome.id}`}
        className="group/tile flex h-full flex-col overflow-hidden rounded-[var(--radius-card)] border border-rule-soft bg-paper-raised transition-[border-color,box-shadow] duration-300 hover:border-rule hover:shadow-[var(--shadow-lift)] focus-visible:shadow-[var(--shadow-lift)]"
      >
        <div className="relative h-28 overflow-hidden border-b border-rule-soft bg-paper-sunk/60">
          {hasMap ? (
            <div className="size-full transition-transform duration-700 ease-[var(--ease-out-soft)] group-hover/tile:scale-[1.03]">
              <LivingMap variant="mini" nodes={outcome.mapNodes} edges={outcome.mapEdges} states={states} gapNodeIds={gapNodeIds} className="size-full" />
            </div>
          ) : (
            <EmptyMap />
          )}
          <span className="absolute top-2 right-2 grid size-6 place-items-center rounded-md bg-paper-raised/90 text-ink-faint opacity-0 transition-all duration-300 group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100">
            <ArrowUpRight className="size-3.5" aria-hidden />
          </span>
        </div>
        <div className="flex flex-1 flex-col gap-1.5 p-3.5">
          <h3 className="display line-clamp-2 text-lead leading-snug font-medium text-balance">{outcome.label}</h3>
          <p className="text-small text-ink-soft">{describeProgress(states, outcome.mapNodes.length)}</p>
          {untangle && <p className="text-small font-medium text-living">{untangle.label}</p>}
          <div className="mt-auto flex items-center gap-2 pt-2">
            <span className="flex -space-x-1.5" aria-hidden>
              {shown.map((r) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={r.id} src={r.thumbnailUrl ?? thumbnailFor(r.externalId)} alt="" className="size-4.5 rounded-full object-cover ring-2 ring-paper-raised" />
              ))}
            </span>
            <span className="min-w-0 truncate text-caption text-ink-faint">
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
