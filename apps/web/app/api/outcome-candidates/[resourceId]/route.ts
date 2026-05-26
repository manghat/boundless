import { NextRequest, NextResponse } from "next/server";
import {
  createNeonDatabase,
  DrizzleOutcomeCandidateProjectionStore,
} from "@broadly/db";
import { resolveAuthContext } from "@/lib/auth/context";

const store = process.env["DATABASE_URL"]
  ? new DrizzleOutcomeCandidateProjectionStore(createNeonDatabase(process.env["DATABASE_URL"]))
  : null;

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ resourceId: string }> },
) {
  const auth = await resolveAuthContext(req.headers);
  if (auth.status !== "authenticated") {
    return NextResponse.json({ ok: false, kind: "unauthenticated" }, { status: 401 });
  }
  if (!store) {
    return NextResponse.json(
      { ok: false, kind: "misconfigured", message: "DATABASE_URL is not configured." },
      { status: 503 },
    );
  }

  const { resourceId } = await params;
  const decoded = decodeURIComponent(resourceId);

  const row = await store.loadByResourceId(auth.ctx.workspaceId, decoded);
  if (!row) {
    return NextResponse.json({ ok: true, status: "missing" });
  }

  // Guard against any workspace bleed-through.
  if (row.workspaceId !== auth.ctx.workspaceId) {
    return NextResponse.json({ ok: false, kind: "workspace-mismatch" }, { status: 403 });
  }

  return NextResponse.json({
    ok: true,
    status: row.status,
    projectionVersion: row.projectionVersion,
    candidates: row.candidates,
    failureMessage: row.failureMessage,
    generatedAt: row.generatedAt,
    updatedAt: row.updatedAt,
  });
}
