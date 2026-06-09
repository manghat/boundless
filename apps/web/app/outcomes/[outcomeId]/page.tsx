import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import {
  createNeonDatabase,
  DrizzleOpenedOutcomeStore,
} from "@broadly/db";
import { resolveAuthContext } from "@/lib/auth/context";
import { handleLoadOpenedOutcome } from "@/lib/opened-outcomes/handler";
import { buildOutcomeMetadata } from "@/lib/opened-outcomes/routes";
import { OpenedOutcomeOverview } from "@/components/opened-outcome-overview";

const databaseUrl = process.env["DATABASE_URL"];
const openedOutcomeStore = databaseUrl
  ? new DrizzleOpenedOutcomeStore(createNeonDatabase(databaseUrl))
  : null;

type PageProps = { params: Promise<{ outcomeId: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { outcomeId } = await params;
  const decoded = decodeURIComponent(outcomeId);
  const auth = await resolveAuthContext(await headers());
  if (auth.status !== "authenticated" || !openedOutcomeStore) {
    return { title: "Learning Outcome" };
  }
  const found = await handleLoadOpenedOutcome(auth.ctx, openedOutcomeStore, decoded);
  return found.ok ? buildOutcomeMetadata(found.opened) : { title: "Learning Outcome" };
}

export default async function OpenedOutcomePage({ params }: PageProps) {
  const { outcomeId } = await params;
  const decoded = decodeURIComponent(outcomeId);
  const auth = await resolveAuthContext(await headers());

  if (auth.status !== "authenticated") {
    notFound();
  }
  if (!openedOutcomeStore) {
    throw new Error("DATABASE_URL is not configured for opened outcome routes.");
  }

  const found = await handleLoadOpenedOutcome(auth.ctx, openedOutcomeStore, decoded);
  if (!found.ok) {
    notFound();
  }

  return <OpenedOutcomeOverview opened={found.opened} attachments={found.attachments} />;
}
