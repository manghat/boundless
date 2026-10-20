import { cn } from "@/lib/cn";

/**
 * The one section header used everywhere: a ledger line (mono label, hairline,
 * quiet meta), then a small serif title and an optional lede. Sections are
 * told apart by rules and rhythm, not by size. `id` lands on the title, or on
 * the label when there is no title, so aria-labelledby always resolves.
 */
export function SectionHead({
  id,
  label,
  title,
  meta,
  lede,
  className,
}: {
  id?: string;
  label: string;
  title?: React.ReactNode;
  meta?: React.ReactNode;
  lede?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="flex items-center gap-3">
        <p id={title ? undefined : id} className="eyebrow shrink-0">
          {label}
        </p>
        <span aria-hidden className="h-px min-w-6 flex-1 bg-rule-soft" />
        {meta ? <div className="shrink-0 font-mono text-[0.6875rem] text-ink-faint">{meta}</div> : null}
      </div>
      {title ? (
        <h2 id={id} className="display mt-2 text-[1.1875rem] font-medium leading-snug">
          {title}
        </h2>
      ) : null}
      {lede ? <p className={cn("max-w-xl text-[0.8125rem] leading-relaxed text-ink-soft", title ? "mt-1" : "mt-2")}>{lede}</p> : null}
    </div>
  );
}
