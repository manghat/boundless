import { Wordmark } from "@/components/ui/brand";

/** A held breath: the shape of the Study View, quietly shimmering. */
export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Opening your study view…</span>
      <header className="sticky top-0 z-30 h-12 border-b border-rule-soft bg-paper/80">
        <div className="flex h-full items-center gap-4 px-4 sm:px-6">
          <Wordmark />
        </div>
      </header>
      <main className="mx-auto max-w-[88rem] px-4 pb-20 sm:px-6 lg:h-[calc(100dvh-3rem)] lg:overflow-hidden lg:pb-0">
        <div className="grid gap-y-8 lg:h-full lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-x-8 xl:grid-cols-[minmax(0,1fr)_25rem] xl:gap-x-10">
          <div className="pt-3 lg:mx-auto lg:w-full lg:max-w-[max(28rem,calc((100dvh-20rem)*16/9))] lg:pt-4">
            <div className="relative aspect-video overflow-hidden rounded-[var(--radius-card)] bg-paper-deep">
              <div className="shimmer absolute inset-0" />
            </div>
            <div className="relative mt-4 h-8 overflow-hidden rounded-lg bg-paper-sunk">
              <div className="shimmer absolute inset-0" />
            </div>
            <div className="mt-3 h-3 w-2/3 rounded-full bg-paper-sunk" />
            <div className="mt-10 h-6 w-3/4 rounded-md bg-paper-sunk" />
            <div className="mt-4 h-4 w-1/3 rounded-full bg-paper-sunk" />
          </div>
          <div className="space-y-5 lg:border-l lg:border-rule-soft lg:pt-4 lg:pl-6">
            <div className="h-3 w-28 rounded-full bg-paper-sunk" />
            <div className="h-6 w-4/5 rounded-md bg-paper-sunk" />
            <div className="h-20 rounded-lg bg-paper-sunk" />
            <div className="h-40 rounded-lg bg-paper-sunk" />
          </div>
        </div>
      </main>
    </div>
  );
}
