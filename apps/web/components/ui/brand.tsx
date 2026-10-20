import Link from "next/link";
import { cn } from "@/lib/cn";

/** The Broadly mark: three nodes, one growing. */
export function BroadlyMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-7", className)} aria-hidden>
      <path d="M8 22 L16 10 L24 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-ink-faint" />
      <circle cx="8" cy="22" r="3.2" className="fill-ink" />
      <circle cx="24" cy="20" r="3.2" className="fill-paper stroke-ink" strokeWidth="1.5" />
      <circle cx="16" cy="10" r="5" className="fill-living" />
      <circle cx="16" cy="10" r="8" className="fill-none stroke-living/30" strokeWidth="1" />
    </svg>
  );
}

export function Wordmark({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-1.5 rounded-md">
      <BroadlyMark className="size-6 transition-transform duration-500 ease-[var(--ease-spring)] group-hover:rotate-[-8deg]" />
      <span className="display text-[1.0625rem] font-medium tracking-tight">Broadly</span>
    </Link>
  );
}
