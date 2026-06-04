import { NextRequest, NextResponse } from "next/server";
import {
  createNeonDatabase,
  DrizzleLearnerIntentProjectionStore,
  DrizzleOpenedOutcomeStore,
} from "@broadly/db";
import { resolveAuthContext } from "@/lib/auth/context";
import { resolveOpenedOutcomeForLearnerIntent } from "@/lib/learner-intent/handler";

const db = process.env["DATABASE_URL"]
  ? createNeonDatabase(process.env["DATABASE_URL"])
  : null;
const store = db ? new DrizzleLearnerIntentProjectionStore(db) : null;
const openedOutcomeStore = db ? new DrizzleOpenedOutcomeStore(db) : null;

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ resourceId: string }> },
) {
  const auth = await resolveAuthContext(req.headers);
  if (auth.status !== "authenticated") {
    return NextResponse.json({ ok: false, kind: "unauthenticated" }, { status: 401 });
  }
  if (!store || !openedOutcomeStore) {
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
  const opened = await resolveOpenedOutcomeForLearnerIntent(
    auth.ctx,
    openedOutcomeStore,
    projection,
  );
  return NextResponse.json({
    ok: true,
    status: "found",
    projection,
    opened: opened?.opened ?? null,
    attachment: opened?.attachment ?? null,
  });
}
