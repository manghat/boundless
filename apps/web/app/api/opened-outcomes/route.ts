import { NextRequest, NextResponse } from "next/server";
import { createNeonDatabase, DrizzleOpenedOutcomeStore } from "@broadly/db";
import { resolveAuthContext } from "@/lib/auth/context";
import { handleListOpenedOutcomes } from "@/lib/opened-outcomes/handler";

const store = process.env["DATABASE_URL"]
  ? new DrizzleOpenedOutcomeStore(createNeonDatabase(process.env["DATABASE_URL"]))
  : null;

export async function GET(req: NextRequest) {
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
  const result = await handleListOpenedOutcomes(auth.ctx, store);
  return NextResponse.json(result);
}
