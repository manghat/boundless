import { NextRequest, NextResponse } from "next/server";
import {
  createNeonDatabase,
  DrizzleLearnerIntentProjectionStore,
} from "@broadly/db";
import { resolveAuthContext } from "@/lib/auth/context";
import { handleRecordOutcomeSelection } from "@/lib/learner-intent/handler";

const store = process.env["DATABASE_URL"]
  ? new DrizzleLearnerIntentProjectionStore(
      createNeonDatabase(process.env["DATABASE_URL"]),
    )
  : null;

export async function POST(req: NextRequest) {
  const auth = await resolveAuthContext(req.headers);
  if (auth.status !== "authenticated") {
    return NextResponse.json(
      { ok: false, kind: "unauthenticated", message: "Sign in to save your outcome pick." },
      { status: 401 },
    );
  }
  if (!store) {
    return NextResponse.json(
      { ok: false, kind: "misconfigured", message: "DATABASE_URL is not configured." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { ok: false, kind: "invalid-body", message: "Request body must be JSON." },
      { status: 400 },
    );
  }

  const result = await handleRecordOutcomeSelection(auth.ctx, store, new Date(), body);
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
