import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getLearner } from "@/lib/learner";
import { getResource, LearningError, listOutcomes } from "@/lib/learning/service";
import { GuestGate } from "@/components/shell/guest-gate";
import { AppHeader } from "@/components/shell/app-header";
import { ExistingOutcomes } from "@/components/reading/existing-outcomes";
import { ReadingRoom } from "@/components/reading/reading-room";

type Params = { params: Promise<{ resourceId: string }> };

export const metadata: Metadata = { title: "Reading room" };

export default async function ReadPage({ params }: Params) {
  const { resourceId } = await params;
  const learner = await getLearner();
  if (!learner) return <GuestGate />;

  let resource;
  try {
    resource = await getResource(learner.id, resourceId);
  } catch (err) {
    if (err instanceof LearningError && err.status === 404) notFound();
    throw err;
  }

  const outcomes = (await listOutcomes(learner.id)).filter((o) => o.resources.some((r) => r.id === resource.id));

  return (
    <>
      <AppHeader learner={learner}>
        <nav aria-label="Breadcrumb" className="hidden items-center gap-2 text-sm sm:flex">
          <Link href="/" className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-ink-soft transition-colors hover:bg-paper-sunk hover:text-ink">
            <ArrowLeft className="size-3.5" aria-hidden /> Your desk
          </Link>
        </nav>
      </AppHeader>
      <main>
        <ReadingRoom
          // A fresh mount per resource, so state never leaks between reads.
          key={resource.id}
          resource={{
            id: resource.id,
            title: resource.title,
            author: resource.author,
            thumbnailUrl: resource.thumbnailUrl,
            externalId: resource.externalId,
            url: resource.url,
            durationSeconds: resource.durationSeconds,
            understanding: resource.status === "ready" ? resource.understanding : null,
          }}
          existing={<ExistingOutcomes outcomes={outcomes} />}
        />
      </main>
    </>
  );
}
