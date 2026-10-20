import { Wordmark } from "@/components/ui/brand";
import { ConstellationSketch } from "@/components/workspace/ui";

/** The workspace is loading: the shape of its panes, quietly breathing. */
export default function Loading() {
  const bar = "relative overflow-hidden rounded bg-paper-deep/70";
  return (
    <div className="lg:pl-56">
      <div aria-hidden className="fixed inset-y-0 left-0 hidden w-56 border-r border-rule-soft bg-paper-sunk/50 lg:block">
        <div className="flex h-12 items-center px-4">
          <Wordmark />
        </div>
      </div>
      <header className="h-12 border-b border-rule-soft">
        <div className="flex h-full items-center px-4 sm:px-6 lg:hidden">
          <Wordmark />
        </div>
      </header>
      <main className="flex flex-col lg:h-[calc(100dvh-3rem)]" aria-busy="true" aria-label="Opening your outcome workspace">
        <div className="shrink-0 space-y-2 border-b border-rule-soft px-4 py-4 sm:px-6" role="status" aria-label="Loading your outcome">
          <div className={`${bar} h-6 w-[min(32rem,90%)]`}>
            <div className="shimmer absolute inset-0" />
          </div>
          <div className={`${bar} h-3.5 w-[min(24rem,70%)]`} />
          <div className={`${bar} h-2.5 w-48`} />
        </div>
        <div className="grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_24rem] xl:grid-cols-[minmax(0,1fr)_27rem]">
          <div className="grid min-h-[22rem] place-items-center px-4 py-4 sm:px-6">
            <div className="flex flex-col items-center text-center">
              <ConstellationSketch className="w-44 max-w-full" />
              <p className="display mt-3 text-[1rem] text-ink-soft">Unfolding your map…</p>
            </div>
          </div>
          <div className="border-t border-rule-soft lg:border-t-0 lg:border-l">
            <div className="flex h-10 items-center gap-5 border-b border-rule-soft px-5">
              {[10, 9, 14, 12].map((w, i) => (
                <div key={i} className={`${bar} h-2.5`} style={{ width: `${w * 4}px` }} />
              ))}
            </div>
            <div className="space-y-5 px-5 py-5">
              <div className={`${bar} h-5 w-full`}>
                <div className="shimmer absolute inset-0" />
              </div>
              <div className={`${bar} h-5 w-4/5`} />
              <div className={`${bar} h-3 w-full`} />
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex gap-3">
                  <div className="size-6 shrink-0 rounded-md bg-paper-deep/70" />
                  <div className="flex-1 space-y-2 pt-0.5">
                    <div className={`${bar} h-3 w-3/4`} />
                    <div className={`${bar} h-2.5 w-full`} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
