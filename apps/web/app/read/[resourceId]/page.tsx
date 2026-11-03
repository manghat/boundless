import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getLearner } from "@/lib/learner";
import { getResource, LearningError, listHeldConcepts } from "@/lib/learning/service";
import { loadLibrary } from "@/components/shell/nav-data";
import { SignInScreen } from "@/components/shell/sign-in-screen";
import { AppShell } from "@/components/shell/app-shell";
import { ExistingOutcomes } from "@/components/reading/existing-outcomes";
import { ReadingRoom } from "@/components/reading/reading-room";

type Params = { params: Promise<{ resourceId: string }> };

export const metadata: Metadata = { title: "Reading room" };

export default async function ReadPage({ params }: Params) {
  const { resourceId } = await params;
  const learner = await getLearner();
  if (!learner) return <SignInScreen />;

  let resource;
  try {
    resource = await getResource(learner.id, resourceId);
  } catch (err) {
    if (err instanceof LearningError && err.status === 404) notFound();
    throw err;
  }

  const [library, ledger] = await Promise.all([loadLibrary(learner.id), listHeldConcepts(learner.id)]);
  const outcomes = library.outcomes.filter((o) => o.resources.some((r) => r.id === resource.id));

  return (
    <AppShell
      learner={learner}
      active={{ kind: "resource", id: resource.id }}
      bar={
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-ui text-ink-faint">
          <Link href="/" className="inline-flex shrink-0 items-center gap-1 rounded-md transition-colors hover:text-ink">
            <ArrowLeft className="size-3.5 lg:hidden" aria-hidden />
            Desk
          </Link>
          <span aria-hidden className="hidden sm:inline">
            /
          </span>
          <span className="hidden min-w-0 truncate text-ink-soft sm:inline" aria-current="page">
            Reading room
          </span>
        </nav>
      }
    >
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
          ledger={ledger.map(({ conceptId, label, state, outcomeLabel }) => ({ conceptId, label, state, outcomeLabel }))}
          existing={<ExistingOutcomes outcomes={outcomes} />}
        />
      </main>
    </AppShell>
  );
}
