import { NextRequest, NextResponse } from "next/server";
import {
  createNeonDatabase,
  diffProjectionUpdates,
  DrizzleProjectionUpdateStore,
  type ProjectionUpdateFilter,
  type ProjectionVersionSnapshot,
} from "@broadly/db";
import { resolveAuthContext } from "@/lib/auth/context";
import { formatSseEvent, type ProjectionUpdate } from "@/lib/projection-updates";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const encoder = new TextEncoder();
const pollIntervalMs = 2_000;

const store = process.env["DATABASE_URL"]
  ? new DrizzleProjectionUpdateStore(createNeonDatabase(process.env["DATABASE_URL"]))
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
  const streamStore = store;
  const workspaceId = auth.ctx.workspaceId;

  const filter: ProjectionUpdateFilter = {
    resourceId: req.nextUrl.searchParams.get("resourceId") ?? undefined,
    outcomeId: req.nextUrl.searchParams.get("outcomeId") ?? undefined,
  };

  let closed = false;
  const seen = new Map<string, ProjectionVersionSnapshot>();

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      async function poll() {
        while (!closed) {
          const snapshots = await streamStore.listCurrentVersions(workspaceId, filter);
          const updates = diffProjectionUpdates(seen, snapshots);
          for (const snapshot of snapshots) {
            seen.set(snapshot.key, snapshot);
          }
          for (const update of updates) {
            controller.enqueue(
              encoder.encode(formatSseEvent("projection-update", toPayload(update))),
            );
          }
          if (updates.length === 0) {
            controller.enqueue(encoder.encode(": heartbeat\n\n"));
          }
          await sleep(pollIntervalMs);
        }
      }

      poll().catch((err) => controller.error(err));
    },
    cancel() {
      closed = true;
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}

function toPayload(snapshot: ProjectionVersionSnapshot): ProjectionUpdate {
  return {
    projection: snapshot.projection,
    key: snapshot.key,
    resourceId: snapshot.resourceId,
    outcomeId: snapshot.outcomeId,
    projectionVersion: snapshot.projectionVersion,
    updatedAt: snapshot.updatedAt,
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
