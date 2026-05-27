import { NextRequest, NextResponse } from "next/server";
import {
  createNeonDatabase,
  DrizzleLearnerIntentProjectionStore,
} from "@broadly/db";
import { resolveAuthContext } from "@/lib/auth/context";

const store = process.env["DATABASE_URL"]
  ? new DrizzleLearnerIntentProjectionStore(
      createNeonDatabase(process.env["DATABASE_URL"]),
    )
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

  const projection = await store.loadByResource(
    auth.ctx.workspaceId,
    decoded,
    auth.ctx.learnerId,
  );
  if (!projection) {
    return NextResponse.json({ ok: true, status: "missing" });
  }
  return NextResponse.json({ ok: true, status: "found", projection });
}
