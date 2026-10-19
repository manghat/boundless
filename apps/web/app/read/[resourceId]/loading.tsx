import { BroadlyMark } from "@/components/ui/brand";

/** Shown while the resource loads on the server: the same calm attention as the real thing. */
export default function Loading() {
  return (
    <div className="min-h-dvh" role="status" aria-label="Opening the reading room">
      <div className="h-16" />
      <div className="mx-auto max-w-5xl px-5 pt-8 sm:px-8 sm:pt-12">
        <div className="grid items-center gap-7 lg:grid-cols-[minmax(0,23rem)_1fr] lg:gap-12">
          <div className="relative aspect-video overflow-hidden rounded-[1.25rem] bg-paper-deep ring-1 ring-rule-soft">
            <div className="shimmer absolute inset-0" />
            <BroadlyMark className="absolute top-1/2 left-1/2 size-10 -translate-x-1/2 -translate-y-1/2 animate-breathe opacity-60" />
          </div>
          <div className="space-y-4">
            <div className="h-3 w-28 rounded bg-paper-deep/70" />
            <div className="h-9 w-[85%] rounded-lg bg-paper-deep/70" />
            <div className="h-9 w-[55%] rounded-lg bg-paper-deep/70" />
            <div className="h-4 w-40 rounded bg-paper-deep/50" />
          </div>
        </div>
      </div>
    </div>
  );
}
