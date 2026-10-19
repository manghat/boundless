import { Wordmark } from "@/components/ui/brand";

/** A held breath: the shape of the Study View, quietly shimmering. */
export default function Loading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <span className="sr-only">Opening your study view…</span>
      <header className="sticky top-0 z-30 bg-paper/80">
        <div className="mx-auto flex h-16 max-w-[88rem] items-center gap-4 px-5 sm:px-8">
          <Wordmark />
        </div>
      </header>
      <main className="mx-auto max-w-[88rem] px-4 pb-28 sm:px-8">
        <div className="grid gap-y-8 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-x-12 xl:grid-cols-[minmax(0,1fr)_26rem] xl:gap-x-14">
          <div className="pt-3 lg:pt-4">
            <div className="relative aspect-video overflow-hidden rounded-[1.25rem] bg-paper-deep">
              <div className="shimmer absolute inset-0" />
            </div>
            <div className="relative mt-6 h-10 overflow-hidden rounded-xl bg-paper-sunk">
              <div className="shimmer absolute inset-0" />
            </div>
            <div className="mt-3 h-3 w-2/3 rounded-full bg-paper-sunk" />
            <div className="mt-12 h-9 w-3/4 rounded-xl bg-paper-sunk" />
            <div className="mt-4 h-4 w-1/3 rounded-full bg-paper-sunk" />
          </div>
          <div className="space-y-5 lg:border-l lg:border-rule-soft lg:pt-4 lg:pl-8">
            <div className="h-3 w-28 rounded-full bg-paper-sunk" />
            <div className="h-9 w-4/5 rounded-xl bg-paper-sunk" />
            <div className="h-24 rounded-2xl bg-paper-sunk" />
            <div className="h-44 rounded-2xl bg-paper-sunk" />
          </div>
        </div>
      </main>
    </div>
  );
}
