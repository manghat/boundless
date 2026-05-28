import { NextRequest, NextResponse } from "next/server";
import {
  createNeonDatabase,
  DrizzleResourceFitProjectionStore,
} from "@broadly/db";
import { resolveAuthContext } from "@/lib/auth/context";
import { readResourceFitProjection } from "@/lib/resource-fit/handler";

const store = process.env["DATABASE_URL"]
  ? new DrizzleResourceFitProjectionStore(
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
  const outcomeId = req.nextUrl.searchParams.get("outcomeId");
  if (!outcomeId) {
    return NextResponse.json(
      { ok: false, kind: "invalid-query", message: "outcomeId query parameter is required" },
      { status: 400 },
    );
  }

  const result = await readResourceFitProjection(
    store,
    auth.ctx.workspaceId,
    decoded,
    outcomeId,
    { allowStaleFallback: req.nextUrl.searchParams.get("allowStaleFallback") === "true" },
  );
  return NextResponse.json(result);
}
