import { NextRequest, NextResponse } from "next/server";
import {
  createLearningLibraryStore,
  createOutcomeCandidateProjectionStore,
} from "@broadly/db";
import { resolveAuthContext } from "@/lib/auth/context";

const libraryStore = createLearningLibraryStore();
const outcomeStore = createOutcomeCandidateProjectionStore();

export async function GET(req: NextRequest) {
  const auth = await resolveAuthContext(req.headers);
  if (auth.status !== "authenticated") {
    return NextResponse.json({ ok: false, kind: "unauthenticated" }, { status: 401 });
  }
  if (!libraryStore) {
    return NextResponse.json({ ok: true, items: [] });
  }

  const entries = await libraryStore.listByWorkspace(auth.ctx.workspaceId);

  // Enrich each entry with outcome-candidate status via a single batch lookup
  // so the UI can show a "Generated / Pending / Failed" badge without issuing
  // one projection read per resource (no N+1).
  const statuses = outcomeStore
    ? await outcomeStore.loadStatusesByResourceIds(
        auth.ctx.workspaceId,
        entries.map((entry) => entry.resourceId),
      )
    : new Map<string, string>();

  const items = entries.map((entry) => ({
    resourceId: entry.resourceId,
    title: entry.title,
    url: entry.url,
    channelName: entry.channelName,
    transcriptAvailable: entry.transcriptAvailable,
    importedAt: entry.importedAt,
    updatedAt: entry.updatedAt,
    outcomeStatus: statuses.get(entry.resourceId) ?? null,
  }));

  return NextResponse.json({ ok: true, items });
}
