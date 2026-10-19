import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Outcome } from "@/lib/db";
import { deriveNodeStates } from "@/lib/learning/map";
import { LivingMap } from "@/components/map/living-map";
import { timeAgo } from "@/components/desk/format";

/** Maps this resource already feeds. Rendered on the server and slotted into the Reading Room. */
export function ExistingOutcomes({ outcomes }: { outcomes: Outcome[] }) {
  if (!outcomes.length) return null;
  return (
    <section aria-labelledby="existing-heading" className="rounded-[var(--radius-card)] bg-living-wash/50 px-4 py-3.5">
      <p className="eyebrow">Already on your desk</p>
      <h2 id="existing-heading" className="display mt-1 text-[1rem] font-medium">
        {outcomes.length === 1 ? "You’re already using this for a map" : `You’re already using this on ${outcomes.length} maps`}
      </h2>
      <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
        {outcomes.map((o) => {
          const states = deriveNodeStates({ nodes: o.mapNodes, progress: o.progress, attachments: [] });
          return (
            <li key={o.id}>
              <Link
                href={`/o/${o.id}`}
                className="group flex items-center gap-3 rounded-lg bg-paper-raised/80 p-2 pr-3 transition-[background,transform] duration-300 hover:bg-paper-raised focus-visible:bg-paper-raised"
              >
                <span className="h-10 w-16 shrink-0 overflow-hidden rounded-md bg-paper-sunk">
                  {o.mapNodes.length > 0 && (
                    <LivingMap variant="mini" nodes={o.mapNodes} edges={o.mapEdges} states={states} className="size-full" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 block text-[0.8125rem] leading-snug font-medium">{o.label}</span>
                  <span className="block text-[0.6875rem] text-ink-faint">Active {timeAgo(o.updatedAt)}</span>
                </span>
                <ArrowRight className="size-3.5 shrink-0 text-ink-faint transition-transform duration-300 group-hover:translate-x-1 group-hover:text-ink" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-2.5 text-[0.75rem] text-ink-soft">Or begin a new outcome from this same video.</p>
    </section>
  );
}
