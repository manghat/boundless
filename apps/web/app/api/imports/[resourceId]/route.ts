import { NextRequest, NextResponse } from "next/server";
import { createLearningLibraryStore } from "@broadly/db";
import { resolveAuthContext } from "@/lib/auth/context";

const libraryStore = createLearningLibraryStore();

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ resourceId: string }> },
) {
  const auth = await resolveAuthContext(req.headers);
  if (auth.status !== "authenticated") {
    return NextResponse.json({ ok: false, kind: "unauthenticated" }, { status: 401 });
  }
  if (!libraryStore) {
    return NextResponse.json(
      { ok: false, kind: "misconfigured", message: "DATABASE_URL is not configured." },
      { status: 503 },
    );
  }

  const { resourceId } = await params;
  const decoded = decodeURIComponent(resourceId);
  const resource = await libraryStore.loadResourcePayload(auth.ctx.workspaceId, decoded);
  if (!resource) {
    return NextResponse.json({ ok: false, kind: "not-found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true, resource, resourceId: decoded });
}
