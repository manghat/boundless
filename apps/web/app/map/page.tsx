import type { Metadata } from "next";
import { getLearner } from "@/lib/learner";
import { getMapView, getWholeMap } from "@/lib/learning/map-service";
import { AppShell } from "@/components/shell/app-shell";
import { SignInScreen } from "@/components/shell/sign-in-screen";
import { WholeMapView } from "@/components/whole-map/whole-map-view";

export const metadata: Metadata = { title: "Your whole map" };

type Props = { searchParams: Promise<{ outcome?: string | string[] }> };

/** The whole Learning Map, every region at once, through the learner's lens. `?outcome=` opens it on one outcome. */
export default async function WholeMapPage({ searchParams }: Props) {
  const learner = await getLearner();
  if (!learner) return <SignInScreen />;
  const [whole, view, { outcome }] = await Promise.all([getWholeMap(learner.id), getMapView(learner.id), searchParams]);

  return (
    <AppShell learner={learner} active={{ kind: "map" }}>
      <main className="mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6">
        <p className="eyebrow">Your whole map</p>
        <h1 className="display mt-2 text-display-lg font-medium">Everything you’re learning, standing on its reasons.</h1>
        <div className="mt-6">
          <WholeMapView whole={whole} initialView={view} initialFocus={typeof outcome === "string" ? outcome : null} />
        </div>
      </main>
    </AppShell>
  );
}
