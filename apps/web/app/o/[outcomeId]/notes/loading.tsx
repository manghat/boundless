import { Wordmark } from "@/components/ui/brand";

/** Field Notes are loading: the shape of the sheet, not the workspace's panes. */
export default function Loading() {
  const bar = "rounded bg-paper-deep/70";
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
      <main className="mx-auto max-w-2xl px-4 pt-8 pb-16 sm:px-6" aria-busy="true" aria-label="Opening your Field Notes">
        <p className="eyebrow">Field Notes</p>
        <div className={`${bar} relative mt-2 h-6 w-3/4 overflow-hidden`}>
          <div className="shimmer absolute inset-0" />
        </div>
        <div className="mt-6 space-y-6 border-t border-rule-soft pt-5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="space-y-2.5">
              <div className={`${bar} h-4 w-1/3`} />
              <div className={`${bar} h-3 w-full`} />
              <div className={`${bar} h-3 w-4/5`} />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
