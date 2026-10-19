import { Wordmark } from "@/components/ui/brand";
import { ConstellationSketch } from "@/components/workspace/ui";

/** The workspace is loading: the shape of the page, quietly breathing. */
export default function Loading() {
  const bar = "relative overflow-hidden rounded-full bg-paper-deep/70";
  return (
    <>
      <header className="border-b border-transparent">
        <div className="mx-auto flex h-16 max-w-[88rem] items-center px-5 sm:px-8">
          <Wordmark />
        </div>
      </header>
      <main className="mx-auto max-w-[88rem] px-5 pb-32 pt-8 sm:px-8 sm:pt-12" aria-busy="true" aria-label="Opening your outcome workspace">
        <p className="eyebrow">Outcome workspace</p>
        <div className="mt-4 space-y-3.5" role="status" aria-label="Loading your outcome">
          <div className={`${bar} h-9 w-[min(34rem,90%)] sm:h-12`}>
            <div className="shimmer absolute inset-0" />
          </div>
          <div className={`${bar} h-9 w-[min(22rem,60%)] sm:h-12`}>
            <div className="shimmer absolute inset-0" />
          </div>
        </div>

        <div className="mt-12 grid gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
          <div className="grid h-[min(68vh,38rem)] min-h-[22rem] place-items-center rounded-[2rem] bg-paper-sunk ring-1 ring-rule-soft">
            <div className="flex flex-col items-center px-6 text-center">
              <ConstellationSketch className="w-60 max-w-full" />
              <p className="display mt-4 text-xl text-ink-soft">Unfolding your map…</p>
            </div>
          </div>
          <div className="space-y-10">
            <div className="space-y-3">
              <div className={`${bar} h-3 w-16`} />
              <div className={`${bar} h-7 w-full`}>
                <div className="shimmer absolute inset-0" />
              </div>
              <div className={`${bar} h-7 w-4/5`}>
                <div className="shimmer absolute inset-0" />
              </div>
              <div className={`${bar} mt-5 h-4 w-full`} />
            </div>
            <div className="space-y-5">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex gap-3.5">
                  <div className="size-9 shrink-0 rounded-full bg-paper-deep/70" />
                  <div className="flex-1 space-y-2.5 pt-1">
                    <div className={`${bar} h-3.5 w-3/4`}>
                      <div className="shimmer absolute inset-0" />
                    </div>
                    <div className={`${bar} h-3 w-full`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
