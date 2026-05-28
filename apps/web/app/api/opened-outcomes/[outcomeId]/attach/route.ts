import { NextRequest, NextResponse } from "next/server";
import { createNeonDatabase, DrizzleOpenedOutcomeStore } from "@broadly/db";
import { resolveAuthContext } from "@/lib/auth/context";
import { handleAttachResource } from "@/lib/opened-outcomes/handler";

const store = process.env["DATABASE_URL"]
  ? new DrizzleOpenedOutcomeStore(createNeonDatabase(process.env["DATABASE_URL"]))
  : null;

export async function POST(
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
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, kind: "invalid-body", message: "Request body must be JSON." },
      { status: 400 },
    );
  }

  const result = await handleAttachResource(
    auth.ctx,
    store,
    new Date(),
    decodeURIComponent(outcomeId),
    body,
  );
  const status = result.ok ? 200 : result.kind === "not-found" ? 404 : 400;
  return NextResponse.json(result, { status });
}
