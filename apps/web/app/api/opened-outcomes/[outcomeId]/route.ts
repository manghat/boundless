import { NextRequest, NextResponse } from "next/server";
import { createNeonDatabase, DrizzleOpenedOutcomeStore } from "@broadly/db";
import { resolveAuthContext } from "@/lib/auth/context";
import { handleLoadOpenedOutcome } from "@/lib/opened-outcomes/handler";

const store = process.env["DATABASE_URL"]
  ? new DrizzleOpenedOutcomeStore(createNeonDatabase(process.env["DATABASE_URL"]))
  : null;

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ outcomeId: string }> },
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

  const { outcomeId } = await params;
  const result = await handleLoadOpenedOutcome(
    auth.ctx,
    store,
    decodeURIComponent(outcomeId),
  );
  if (!result.ok) {
    return NextResponse.json(result, { status: 404 });
  }
  return NextResponse.json(result);
}
