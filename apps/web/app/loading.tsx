/**
 * Stable Learner Home skeleton. Preserves the eventual two-column layout
 * (active outcomes / recent resources on the left, import panel on the right)
 * so the home surface doesn't reflow or flash an empty default while the
 * server payload streams in.
 */
export default function HomeLoading() {
  return (
    <main className="desk-shell flex items-center" aria-hidden="true" data-testid="home-loading">
      <div className="desk-page grid items-center gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(360px,0.95fr)]">
        <section className="space-y-8">
          <div className="space-y-4">
            <div className="bg-muted/60 h-4 w-32 animate-pulse rounded" />
            <div className="space-y-3">
              <div className="bg-muted/60 h-10 w-3/4 animate-pulse rounded" />
              <div className="bg-muted/40 h-4 w-2/3 animate-pulse rounded" />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="desk-panel h-28 animate-pulse" />
            <div className="desk-panel h-28 animate-pulse" />
          </div>
          <div className="desk-panel space-y-2 p-4">
            <div className="bg-muted/60 h-4 w-40 animate-pulse rounded" />
            <div className="bg-muted/40 h-12 animate-pulse rounded" />
            <div className="bg-muted/40 h-12 animate-pulse rounded" />
          </div>
        </section>
        <section className="desk-panel p-5 sm:p-6">
          <div className="space-y-4">
            <div className="bg-muted/60 h-6 w-48 animate-pulse rounded" />
            <div className="bg-muted/40 h-11 animate-pulse rounded" />
            <div className="bg-muted/30 h-20 animate-pulse rounded" />
          </div>
        </section>
      </div>
    </main>
  );
}
