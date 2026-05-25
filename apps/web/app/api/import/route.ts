import { NextRequest, NextResponse } from "next/server";
import { InMemoryLearningResourceImportStore } from "@broadly/db";
import { ActorType, type AuthContext } from "@broadly/domain";
import { CommandRejectionReason, handleImportLearningResource } from "@broadly/workflows";
import { ingestYouTubeResource } from "@/lib/ingest";

const importStore = new InMemoryLearningResourceImportStore();

export async function POST(req: NextRequest) {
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
    authContextFromRequest(req),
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

function authContextFromRequest(req: NextRequest): AuthContext {
  return {
    learnerId: req.headers.get("x-learner-id") ?? "demo-learner",
    workspaceId: req.headers.get("x-workspace-id") ?? "demo-workspace",
    sessionId: req.headers.get("x-session-id") ?? "demo-session",
    actorType: ActorType.Learner,
  };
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
