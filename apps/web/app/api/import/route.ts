import { NextRequest, NextResponse } from "next/server";
import {
  createLearningLibraryStore,
  createLearningResourceImportStore,
  createOutcomeCandidateProjectionStore,
  OutcomeCandidateProjectionStatus,
} from "@broadly/db";
import { CommandRejectionReason, handleImportLearningResource } from "@broadly/workflows";
import { resolveAuthContext } from "@/lib/auth/context";
import { ingestYouTubeResource } from "@/lib/ingest";
import { extractVideoId, isValidYouTubeUrl } from "@/lib/youtube";

const importStore = createLearningResourceImportStore();
const outcomeProjectionStore = createOutcomeCandidateProjectionStore();
const libraryStore = createLearningLibraryStore();

export async function POST(req: NextRequest) {
  const auth = await resolveAuthContext(req.headers);
  if (auth.status !== "authenticated") {
    return NextResponse.json(
      { ok: false, kind: "unauthenticated", message: "Sign in with Google to import resources." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || !("url" in body) || typeof (body as { url: unknown }).url !== "string") {
    return NextResponse.json({ error: "Missing url field" }, { status: 400 });
  }

  const url = (body as { url: string }).url.trim();

  // Dedup: if this video was already imported AND has generated outcome
  // candidates, resume into the saved state rather than re-running the
  // worker pipeline. Re-import is still allowed when outcomes failed or
  // were never generated, so the user has a way to retry.
  if (libraryStore && isValidYouTubeUrl(url)) {
    const videoId = extractVideoId(url);
    if (videoId) {
      const resourceId = `youtube:${videoId}`;
      const existing = await libraryStore.loadResourcePayload(
        auth.ctx.workspaceId,
        resourceId,
      );
      if (existing) {
        const outcomeRow = outcomeProjectionStore
          ? await outcomeProjectionStore.loadByResourceId(auth.ctx.workspaceId, resourceId)
          : null;
        if (outcomeRow?.status === OutcomeCandidateProjectionStatus.Generated) {
          return NextResponse.json({
            ok: true,
            resource: existing,
            resourceId,
            resumed: true,
          });
        }
      }
    }
  }

  const result = await handleImportLearningResource(
    auth.ctx,
    { resourceUrl: url },
    {
      importResource: ingestYouTubeResource,
      store: importStore,
    },
  );

  if (result.status === "rejected") {
    return NextResponse.json(
      { ok: false, kind: result.reason, message: commandRejectionMessage(result.reason) },
      { status: 401 },
    );
  }

  if (!result.value.ok) {
    return NextResponse.json(result.value, { status: 422 });
  }

  // Mark the outcome-candidate projection as pending so the UI knows
  // generation is in flight while the worker runs. Best-effort — if this
  // fails, the worker will still create the projection on success.
  if (outcomeProjectionStore) {
    try {
      await outcomeProjectionStore.markPending(auth.ctx, result.value.resourceId, new Date());
    } catch (err) {
      console.warn("markPending failed (worker will still create projection):", err);
    }
  }

  return NextResponse.json(result.value);
}

function commandRejectionMessage(reason: CommandRejectionReason): string {
  if (reason === CommandRejectionReason.MissingAuthContext) {
    return "Your learning session could not be found. Please refresh and try again.";
  }
  if (reason === CommandRejectionReason.InvalidScope) {
    return "Your learning workspace could not be verified. Please refresh and try again.";
  }
  return "This learning action is not available. Please refresh and try again.";
}
