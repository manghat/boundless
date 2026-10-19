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
    <section aria-labelledby="existing-heading" className="rounded-[1.75rem] bg-living-wash/50 px-5 py-6 sm:px-8">
      <p className="eyebrow">Already on your desk</p>
      <h2 id="existing-heading" className="display mt-1.5 text-2xl font-medium">
        {outcomes.length === 1 ? "You’re already using this for a map" : `You’re already using this on ${outcomes.length} maps`}
      </h2>
      <ul className="mt-5 grid gap-2 sm:grid-cols-2">
        {outcomes.map((o) => {
          const states = deriveNodeStates({ nodes: o.mapNodes, progress: o.progress, attachments: [] });
          return (
            <li key={o.id}>
              <Link
                href={`/o/${o.id}`}
                className="group flex items-center gap-4 rounded-2xl bg-paper-raised/80 p-3 pr-4 transition-[background,transform] duration-300 hover:bg-paper-raised focus-visible:bg-paper-raised"
              >
                <span className="h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-paper-sunk">
                  {o.mapNodes.length > 0 && (
                    <LivingMap variant="mini" nodes={o.mapNodes} edges={o.mapEdges} states={states} className="size-full" />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="display line-clamp-2 block text-[1.0625rem] leading-snug font-medium">{o.label}</span>
                  <span className="mt-0.5 block text-xs text-ink-faint">Active {timeAgo(o.updatedAt)}</span>
                </span>
                <ArrowRight className="size-4 shrink-0 text-ink-faint transition-transform duration-300 group-hover:translate-x-1 group-hover:text-ink" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-sm text-ink-soft">Or begin a new outcome from this same video — below.</p>
    </section>
  );
}
