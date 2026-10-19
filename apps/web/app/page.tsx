import type { Metadata } from "next";
import { getLearner } from "@/lib/learner";
import { listOutcomes, listResources } from "@/lib/learning/service";
import { GuestGate } from "@/components/shell/guest-gate";
import { AppHeader } from "@/components/shell/app-header";
import { DeskConstellation } from "@/components/desk/desk-constellation";
import { HowItWorks } from "@/components/desk/how-it-works";
import { ImportBar } from "@/components/desk/import-bar";
import { OutcomeTile } from "@/components/desk/outcome-tile";
import { ResourceRow } from "@/components/desk/resource-row";
import { SampleVideos } from "@/components/desk/sample-videos";

export const metadata: Metadata = { title: { absolute: "Broadly — your desk" } };

export default async function HomePage() {
  const learner = await getLearner();
  if (!learner) return <GuestGate />;

  const [outcomes, resources] = await Promise.all([listOutcomes(learner.id), listResources(learner.id)]);
  const returning = outcomes.length > 0 || resources.length > 0;
  const firstName = learner.isGuest ? null : learner.name.split(" ")[0];

  // How many maps each resource sits on, so the list can say so quietly.
  const mapCounts = new Map<string, number>();
  for (const o of outcomes) for (const r of o.resources) mapCounts.set(r.id, (mapCounts.get(r.id) ?? 0) + 1);

  const samples = (
    <section aria-labelledby="samples-heading" className={returning ? "mt-24" : "mt-14 sm:mt-20"}>
      <div className="mb-6 flex items-baseline justify-between gap-4">
        <div>
          <p className="eyebrow">Try one</p>
          <h2 id="samples-heading" className="display mt-1.5 text-2xl font-medium sm:text-[1.75rem]">
            {returning ? "Looking for something to read?" : "No link handy? Start with one of these."}
          </h2>
        </div>
      </div>
      <SampleVideos />
    </section>
  );

  return (
    <>
      <AppHeader learner={learner} />
      <main className="mx-auto max-w-6xl px-5 pt-10 pb-28 sm:px-8 sm:pt-16">
        <section className="relative" aria-labelledby="desk-heading">
          <DeskConstellation className="pointer-events-none absolute -top-8 -right-4 hidden w-[24rem] opacity-70 md:block lg:right-0 lg:w-[30rem]" />
          <div className="relative max-w-3xl">
            <p className="eyebrow" style={{ animation: "var(--animate-rise)" }}>
              {firstName ? `${firstName}’s desk` : "Your desk"}
            </p>
            <h1
              id="desk-heading"
              className="display mt-4 text-[clamp(2.75rem,7.2vw,5rem)] font-medium"
              style={{ animation: "var(--animate-rise)", animationDelay: "60ms" }}
            >
              Paste something you’re <span className="display-italic text-living">learning from.</span>
            </h1>
            <p
              className="mt-5 max-w-xl text-[1.0625rem] leading-relaxed text-ink-soft sm:text-lg"
              style={{ animation: "var(--animate-rise)", animationDelay: "140ms" }}
            >
              Broadly watches it with you in mind, tells you honestly which parts are worth your time, and draws a living map of what you’ll be
              able to do.
            </p>
            <div className="mt-9" style={{ animation: "var(--animate-rise)", animationDelay: "220ms" }}>
              <ImportBar />
            </div>
          </div>
        </section>

        {!returning && samples}

        {outcomes.length > 0 && (
          <section aria-labelledby="maps-heading" className="mt-20 sm:mt-24">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-1">
              <div>
                <p className="eyebrow">{outcomes.length === 1 ? "One map" : `${outcomes.length} maps`}</p>
                <h2 id="maps-heading" className="display mt-1.5 text-3xl font-medium sm:text-4xl">
                  Pick up where you left off
                </h2>
              </div>
              <p className="max-w-xs text-sm text-ink-soft">Each map grows from what you watch and what you show yourself.</p>
            </div>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {outcomes.map((o, i) => (
                <OutcomeTile key={o.id} outcome={o} index={i} />
              ))}
            </ul>
          </section>
        )}

        {resources.length > 0 && (
          <section aria-labelledby="recent-heading" className="mt-20 sm:mt-24">
            <div className="mb-7">
              <p className="eyebrow">Your shelf</p>
              <h2 id="recent-heading" className="display mt-1.5 text-3xl font-medium sm:text-4xl">
                Recently read
              </h2>
              {outcomes.length === 0 && (
                <p className="mt-2 max-w-md text-[0.9375rem] text-ink-soft">
                  Open one to choose what you want to be able to do — that’s when your first map begins.
                </p>
              )}
            </div>
            <ul className="grid gap-x-10 gap-y-8 lg:grid-cols-2">
              {resources.slice(0, 8).map((r, i) => (
                <ResourceRow key={r.id} resource={r} mapCount={mapCounts.get(r.id) ?? 0} index={i} />
              ))}
            </ul>
          </section>
        )}

        {returning && samples}

        {!returning && (
          <div className="mt-20 sm:mt-28">
            <HowItWorks />
          </div>
        )}
      </main>
    </>
  );
}
