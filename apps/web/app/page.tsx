import type { Metadata } from "next";
import { getLearner } from "@/lib/learner";
import { scheduleCheckpoint } from "@/lib/learning/checkpoint-schedule";
import { GuestGate } from "@/components/shell/guest-gate";
import { AppShell } from "@/components/shell/app-shell";
import { loadLibrary } from "@/components/shell/nav-data";
import { DeskConstellation } from "@/components/desk/desk-constellation";
import { HowItWorks } from "@/components/desk/how-it-works";
import { ImportBar } from "@/components/desk/import-bar";
import { OutcomeTile } from "@/components/desk/outcome-tile";
import { untangleContinue } from "@/components/untangle/view-model";
import { ResourceRow } from "@/components/desk/resource-row";
import { SAMPLES } from "@/components/desk/samples";
import { SampleVideos } from "@/components/desk/sample-videos";
import { WorthRevisiting } from "@/components/desk/worth-revisiting";
import { remainingAllowance } from "@/lib/learning/allowance";
import { countHeldResources } from "@/lib/learning/held";
import { readyVideoIds, recentOwnerAlerts, roomLeftFor } from "@/lib/learning/service";
import { getMapView, getWholeMap } from "@/lib/learning/map-service";
import { getOpenPractice, listWorthRevisiting } from "@/lib/learning/practice-service";
import { listOpenUntangles } from "@/lib/learning/untangle-service";
import { WholeMapGlimpse } from "@/components/whole-map/whole-map-glimpse";
import { RoomLeft } from "@/components/desk/room-left";
import { SectionHead } from "@/components/ui/section-head";

export const metadata: Metadata = { title: { absolute: "Broadly — your desk" } };

export default async function HomePage() {
  const learner = await getLearner();
  if (!learner) return <GuestGate />;
  // Map housekeeping on the learner's visit, after the page is sent.
  scheduleCheckpoint(learner.id);

  const [{ outcomes, resources }, revisits, heldCount, readySamples, roomLeft, ownerAlerts, whole, mapView, openUntangles, deskPractice] = await Promise.all([
    loadLibrary(learner.id),
    learner.isGuest ? Promise.resolve([]) : listWorthRevisiting(learner.id),
    countHeldResources(learner.id),
    learner.isGuest ? readyVideoIds(SAMPLES.map((s) => s.id)) : Promise.resolve([]),
    // Teaching and practice need an account, so guests aren't shown a teaching allowance.
    learner.isGuest ? Promise.resolve(null) : roomLeftFor(learner),
    learner.isOwner ? recentOwnerAlerts() : Promise.resolve([]),
    getWholeMap(learner.id),
    getMapView(learner.id),
    learner.isGuest ? Promise.resolve([]) : listOpenUntangles(learner.id),
    learner.isGuest ? Promise.resolve(null) : getOpenPractice(learner.id, null),
  ]);
  // Guests can only open what Broadly has already watched; signed-in learners see every sample as before.
  const lockedIds = learner.isGuest ? SAMPLES.filter((s) => !readySamples.includes(s.id)).map((s) => s.id) : [];
  const allowance = remainingAllowance({ isOwner: learner.isOwner, heldCount });
  // One Continue per outcome with an Untangle still open.
  const continues = new Map(openUntangles.flatMap((u) => { const c = untangleContinue(u); return c ? [[u.outcomeId, c] as const] : []; }));
  const returning = outcomes.length > 0 || resources.length > 0;
  const firstName = learner.isGuest ? null : learner.name.split(" ")[0];

  // How many maps each resource sits on, so the list can say so quietly.
  const mapCounts = new Map<string, number>();
  for (const o of outcomes) for (const r of o.resources) mapCounts.set(r.id, (mapCounts.get(r.id) ?? 0) + 1);

  const shelf = resources.length > 0 && (
    <section aria-labelledby="recent-heading">
      <h2 id="recent-heading" className="sr-only">
        Your shelf
      </h2>
      <SectionHead
        label="Your shelf"
        meta={resources.length > 8 ? `8 of ${resources.length}` : `${resources.length}`}
        lede={outcomes.length === 0 ? "Open one to choose what you want to be able to do — that’s when your first map begins." : undefined}
        className="mb-1"
      />
      <ul className={outcomes.length === 0 ? "grid gap-x-8 lg:grid-cols-2" : undefined}>
        {resources.slice(0, 8).map((r, i) => (
          <ResourceRow key={r.id} resource={r} mapCount={mapCounts.get(r.id) ?? 0} index={i} />
        ))}
      </ul>
    </section>
  );

  return (
    <AppShell learner={learner} active={{ kind: "desk" }}>
      <main className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6">
        <section className="relative" aria-labelledby="desk-heading">
          <DeskConstellation className="pointer-events-none absolute -top-4 right-0 hidden w-[12rem] opacity-40 xl:block" />
          <div className="relative max-w-2xl">
            <p className="eyebrow">{firstName ? `${firstName}’s desk` : "Your desk"}</p>
            <h1 id="desk-heading" className="display mt-2 text-display-lg font-medium">
              Paste something you’re <span className="display-italic text-living">learning from.</span>
            </h1>
            {!returning && (
              <p className="mt-2 max-w-lg text-body leading-relaxed text-ink-soft">
                Broadly watches it with you in mind, says honestly which parts are worth your time, and draws a living map of what you’ll be able
                to do.
              </p>
            )}
            <div className="mt-4">
              <ImportBar allowance={allowance} />
              <RoomLeft words={roomLeft} ownerAlerts={ownerAlerts} />
            </div>
          </div>
        </section>

        {returning ? (
          <div className="mt-8 grid gap-x-10 gap-y-10 lg:grid-cols-[minmax(0,1fr)_19rem]">
            <div className="min-w-0 space-y-10">
              <WorthRevisiting groups={revisits} openHref={deskPractice ? `/practice/${deskPractice.id}` : null} />
              {outcomes.length > 0 ? (
                <section aria-labelledby="maps-heading">
                  <h2 id="maps-heading" className="sr-only">
                    Your maps
                  </h2>
                  <SectionHead label="Your maps" meta={outcomes.length === 1 ? "1 map" : `${outcomes.length} maps`} className="mb-3" />
                  <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    {outcomes.map((o, i) => (
                      <OutcomeTile key={o.id} outcome={o} index={i} untangle={continues.get(o.id) ?? null} />
                    ))}
                  </ul>
                </section>
              ) : (
                shelf
              )}
            </div>
            <aside className="min-w-0 space-y-10" aria-label="More to read">
              <WholeMapGlimpse whole={whole} lens={mapView.lens} />
              {outcomes.length > 0 && shelf}
              <section aria-labelledby="samples-heading">
                <SectionHead label="Try one" className="mb-1" />
                <h2 id="samples-heading" className="sr-only">
                  Looking for something to read?
                </h2>
                <SampleVideos compact lockedIds={lockedIds} />
              </section>
            </aside>
          </div>
        ) : (
          <>
            <section aria-labelledby="samples-heading" className="mt-10">
              <SectionHead id="samples-heading" label="Try one" title="No link handy? Start with one of these." className="mb-4" />
              <SampleVideos lockedIds={lockedIds} />
            </section>
            <div className="mt-12">
              <HowItWorks />
            </div>
          </>
        )}
      </main>
    </AppShell>
  );
}
