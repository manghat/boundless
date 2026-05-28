import { NextRequest, NextResponse } from "next/server";
import {
  createNeonDatabase,
  DrizzleLearnerIntentProjectionStore,
  DrizzleOpenedOutcomeStore,
} from "@broadly/db";
import { resolveAuthContext } from "@/lib/auth/context";
import { handleRecordOutcomeSelection } from "@/lib/learner-intent/handler";

const db = process.env["DATABASE_URL"]
  ? createNeonDatabase(process.env["DATABASE_URL"])
  : null;
const store = db ? new DrizzleLearnerIntentProjectionStore(db) : null;
const openedOutcomeStore = db ? new DrizzleOpenedOutcomeStore(db) : null;

export async function POST(req: NextRequest) {
  const auth = await resolveAuthContext(req.headers);
  if (auth.status !== "authenticated") {
    return NextResponse.json(
      { ok: false, kind: "unauthenticated", message: "Sign in to save your outcome pick." },
      { status: 401 },
    );
  }
  if (!store || !openedOutcomeStore) {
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

  const result = await handleRecordOutcomeSelection(
    auth.ctx,
    store,
    new Date(),
    body,
    openedOutcomeStore,
  );
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
