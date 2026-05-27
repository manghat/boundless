import { NextRequest, NextResponse } from "next/server";
import {
  createNeonDatabase,
  DrizzleResourceFitProjectionStore,
} from "@broadly/db";
import { resolveAuthContext } from "@/lib/auth/context";
import { handleRequestResourceFit } from "@/lib/resource-fit/handler";

const store = process.env["DATABASE_URL"]
  ? new DrizzleResourceFitProjectionStore(
      createNeonDatabase(process.env["DATABASE_URL"]),
    )
  : null;

export async function POST(req: NextRequest) {
  const auth = await resolveAuthContext(req.headers);
  if (auth.status !== "authenticated") {
    return NextResponse.json(
      { ok: false, kind: "unauthenticated", message: "Sign in to request Resource Fit." },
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

  const result = await handleRequestResourceFit(
    auth.ctx,
    store,
    new Date(),
    body as Parameters<typeof handleRequestResourceFit>[3],
  );
  const status = result.ok ? 200 : 400;
  return NextResponse.json(result, { status });
}
