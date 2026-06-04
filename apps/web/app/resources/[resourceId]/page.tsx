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
  buildResourceMetadata,
  handleLoadWorkbenchEntry,
  isResumed,
} from "@/lib/resource-workbench/entry";
import { ResourceImportBridge } from "@/components/resource-import-bridge";

const databaseUrl = process.env["DATABASE_URL"];
const libraryStore = createLearningLibraryStore();
const openedOutcomeStore = databaseUrl
  ? new DrizzleOpenedOutcomeStore(createNeonDatabase(databaseUrl))
  : null;

type PageProps = {
  params: Promise<{ resourceId: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { resourceId } = await params;
  const decoded = decodeURIComponent(resourceId);
  const auth = await resolveAuthContext(await headers());
  if (auth.status !== "authenticated" || !libraryStore) {
    return buildResourceMetadata(null);
  }
  const resource = await libraryStore.loadResourcePayload(auth.ctx.workspaceId, decoded);
  return buildResourceMetadata(resource);
}

export default async function ResourcePage({ params, searchParams }: PageProps) {
  const { resourceId } = await params;
  const decoded = decodeURIComponent(resourceId);
  const auth = await resolveAuthContext(await headers());

  // The server-rendered shell (root layout) already gates unauthenticated
  // visitors to a sign-in surface; collapse to not-found here so this private
  // route never renders or queries for a caller without a workspace.
  if (auth.status !== "authenticated") {
    notFound();
  }

  if (!libraryStore || !openedOutcomeStore) {
    throw new Error("DATABASE_URL is not configured for the Resource Workbench route.");
  }

  const result = await handleLoadWorkbenchEntry(
    auth.ctx,
    libraryStore,
    openedOutcomeStore,
    decoded,
  );

  if (!result.ok) {
    notFound();
  }

  const sp = await searchParams;

  return (
    <ResourceImportBridge
      resource={result.resource}
      resourceId={decoded}
      resumed={isResumed(sp["resumed"])}
      activeOutcomes={result.activeOutcomes}
    />
  );
}
