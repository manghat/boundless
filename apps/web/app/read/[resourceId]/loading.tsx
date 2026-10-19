import { BroadlyMark } from "@/components/ui/brand";

/** Shown while the resource loads on the server: the same calm attention as the real thing. */
export default function Loading() {
  return (
    <div className="min-h-dvh" role="status" aria-label="Opening the reading room">
      <div className="h-12 border-b border-rule-soft" />
      <div className="mx-auto max-w-3xl px-4 pt-6 sm:px-6">
        <div className="grid items-start gap-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6">
          <div className="relative aspect-video overflow-hidden rounded-lg bg-paper-deep ring-1 ring-rule-soft">
            <div className="shimmer absolute inset-0" />
            <BroadlyMark className="absolute top-1/2 left-1/2 size-7 -translate-x-1/2 -translate-y-1/2 animate-breathe opacity-60" />
          </div>
          <div className="space-y-2.5">
            <div className="h-2.5 w-24 rounded bg-paper-deep/70" />
            <div className="h-6 w-[85%] rounded-md bg-paper-deep/70" />
            <div className="h-6 w-[55%] rounded-md bg-paper-deep/70" />
            <div className="h-3 w-32 rounded bg-paper-deep/50" />
          </div>
        </div>
      </div>
    </div>
  );
}
