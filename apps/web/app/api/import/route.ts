import { NextRequest, NextResponse } from "next/server";
import { createLearningResourceImportStore } from "@broadly/db";
import { CommandRejectionReason, handleImportLearningResource } from "@broadly/workflows";
import { resolveAuthContext } from "@/lib/auth/context";
import { ingestYouTubeResource } from "@/lib/ingest";

const importStore = createLearningResourceImportStore();

export async function POST(req: NextRequest) {
  const auth = await resolveAuthContext(req.headers);
  if (auth.status !== "authenticated") {
    return NextResponse.json(
      { ok: false, kind: "unauthenticated", message: "Sign in with Google to import resources." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!body || typeof body !== "object" || !("url" in body) || typeof (body as { url: unknown }).url !== "string") {
    return NextResponse.json({ error: "Missing url field" }, { status: 400 });
  }

  const url = (body as { url: string }).url.trim();
  const result = await handleImportLearningResource(
    auth.ctx,
    { resourceUrl: url },
    {
      importResource: ingestYouTubeResource,
      store: importStore,
    },
  );

  if (result.status === "rejected") {
    return NextResponse.json(
      { ok: false, kind: result.reason, message: commandRejectionMessage(result.reason) },
      { status: 401 },
    );
  }

  if (!result.value.ok) {
    return NextResponse.json(result.value, { status: 422 });
  }

  return NextResponse.json(result.value);
}

function commandRejectionMessage(reason: CommandRejectionReason): string {
  if (reason === CommandRejectionReason.MissingAuthContext) {
    return "Your learning session could not be found. Please refresh and try again.";
  }
  if (reason === CommandRejectionReason.InvalidScope) {
    return "Your learning workspace could not be verified. Please refresh and try again.";
  }
  return "This learning action is not available. Please refresh and try again.";
}
