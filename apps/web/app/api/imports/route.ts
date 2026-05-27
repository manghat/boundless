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

  // Best-effort: enrich each entry with outcome-candidate status so the UI
  // can show a "Generated / Pending / Failed" badge without a second roundtrip.
  const items = await Promise.all(
    entries.map(async (entry) => {
      let outcomeStatus: string | null = null;
      if (outcomeStore) {
        const row = await outcomeStore.loadByResourceId(
          auth.ctx.workspaceId,
          entry.resourceId,
        );
        outcomeStatus = row?.status ?? null;
      }
      return {
        resourceId: entry.resourceId,
        title: entry.title,
        url: entry.url,
        channelName: entry.channelName,
        transcriptAvailable: entry.transcriptAvailable,
        importedAt: entry.importedAt,
        updatedAt: entry.updatedAt,
        outcomeStatus,
      };
    }),
  );

  return NextResponse.json({ ok: true, items });
}
