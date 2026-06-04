import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import {
  createLearningLibraryStore,
  createNeonDatabase,
  DrizzleOpenedOutcomeStore,
} from "@broadly/db";
import { resolveAuthContext } from "@/lib/auth/context";
import {
  buildOutcomeResourceMetadata,
  handleLoadOutcomeResource,
} from "@/lib/opened-outcomes/routes";
import { ResourceWorkbench } from "@/components/resource-workbench";

const databaseUrl = process.env["DATABASE_URL"];
const libraryStore = createLearningLibraryStore();
const openedOutcomeStore = databaseUrl
  ? new DrizzleOpenedOutcomeStore(createNeonDatabase(databaseUrl))
  : null;

type PageProps = {
  params: Promise<{ outcomeId: string; resourceId: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { outcomeId, resourceId } = await params;
  const auth = await resolveAuthContext(await headers());
  if (auth.status !== "authenticated" || !openedOutcomeStore || !libraryStore) {
    return { title: "Resource Workbench" };
  }
  const result = await handleLoadOutcomeResource(
    auth.ctx,
    openedOutcomeStore,
    libraryStore,
    decodeURIComponent(outcomeId),
    decodeURIComponent(resourceId),
  );
  return result.ok
    ? buildOutcomeResourceMetadata(result.opened, result.resource)
    : { title: "Resource Workbench" };
}

export default async function OutcomeResourcePage({ params }: PageProps) {
  const { outcomeId, resourceId } = await params;
  const decodedOutcome = decodeURIComponent(outcomeId);
  const decodedResource = decodeURIComponent(resourceId);
  const auth = await resolveAuthContext(await headers());

  if (auth.status !== "authenticated") {
    notFound();
  }
  if (!openedOutcomeStore || !libraryStore) {
    throw new Error("DATABASE_URL is not configured for opened outcome routes.");
  }

  const result = await handleLoadOutcomeResource(
    auth.ctx,
    openedOutcomeStore,
    libraryStore,
    decodedOutcome,
    decodedResource,
  );
  if (!result.ok) {
    notFound();
  }

  return (
    <ResourceWorkbench
      resource={result.resource}
      resourceId={decodedResource}
      resumed
      suppressOpenedNavigation
    />
  );
}
