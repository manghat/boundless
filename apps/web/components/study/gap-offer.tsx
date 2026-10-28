"use client";
import { gapsToUntangle, type GapUntangle } from "@/lib/learning/gap-untangle";
import type { UntangleGap } from "@/lib/learning/untangle";
import { UntangleIt } from "@/components/untangle/untangle-it";

/**
 * Untangle it, at the right moment while watching: a Prerequisite Gap before
 * the video starts (so it lands), a Coverage Gap at the close (to fill what
 * the video left out). Both start, or continue, the outcome's one Untangle.
 */
export function GapOffer({
  outcomeId,
  moment,
  offered,
  allGaps,
  untangles,
  hasUntangle,
}: {
  outcomeId: string;
  moment: "before" | "close";
  offered: UntangleGap[];
  allGaps: UntangleGap[];
  untangles: Record<string, GapUntangle>;
  hasUntangle: boolean;
}) {
  const shown = offered.filter((g) => untangles[g.key] || !hasUntangle);
  if (!shown.length) return null;
  const open = allGaps.filter((g) => untangles[g.key]?.status !== "untangled");
  return (
    <section aria-label={moment === "before" ? "Before you watch" : "What the video left out"} className="mt-4 rounded-lg border border-dashed border-dusk/40 bg-dusk-wash/30 p-3.5">
      <p className="eyebrow">{moment === "before" ? "Worth having first" : "What this video left out"}</p>
      <ul className="mt-2 space-y-2.5">
        {shown.map((g) => (
          <li key={g.key} className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="display text-lead leading-snug">{g.title}</p>
              {g.description ? <p className="text-small text-ink-soft">{g.description}</p> : null}
            </div>
            <UntangleIt outcomeId={outcomeId} gaps={gapsToUntangle(g.key, open)} link={untangles[g.key] ?? null} />
          </li>
        ))}
      </ul>
    </section>
  );
}
