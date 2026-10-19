import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { followUpLine } from "@/lib/learning/follow-ups";
import type { DueFollowUp } from "@/lib/learning/service";
import { SectionHead } from "@/components/ui/section-head";

/**
 * "Worth revisiting": a quiet band of due Follow-up Challenges. The node, the
 * outcome it belongs to, and one warm line — no counts, nothing overdue.
 * With nothing due it isn't there at all.
 */
export function WorthRevisiting({ followUps }: { followUps: DueFollowUp[] }) {
  if (!followUps.length) return null;
  return (
    <section aria-labelledby="revisit-heading">
      <SectionHead id="revisit-heading" label="Worth revisiting" className="mb-1" />
      <h2 id="revisit-heading" className="sr-only">
        Worth revisiting
      </h2>
      <ul className="grid gap-x-8 sm:grid-cols-2">
        {followUps.map((f, i) => (
          <li key={f.id} className="border-b border-rule-soft" style={{ animation: "var(--animate-rise)", animationDelay: `${80 + i * 80}ms` }}>
            <Link href={`/o/${f.outcomeId}?followUp=${f.id}`} className="group/revisit flex items-start gap-3 py-3">
              <span className="min-w-0 flex-1">
                <span className="block text-[0.8125rem] font-medium leading-snug text-ink">{f.nodeLabel}</span>
                <span className="mt-0.5 block truncate text-[0.6875rem] text-ink-faint">{f.outcomeLabel}</span>
                <span className="mt-1 block text-[0.75rem] leading-relaxed text-ink-soft">{followUpLine(f.round, f.nodeLabel)}</span>
              </span>
              <ArrowRight
                className="mt-1 size-3.5 shrink-0 -translate-x-1 text-ink-faint opacity-0 transition-all duration-300 group-hover/revisit:translate-x-0 group-hover/revisit:opacity-100 group-focus-visible/revisit:translate-x-0 group-focus-visible/revisit:opacity-100"
                aria-hidden
              />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
