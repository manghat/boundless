import { NextRequest, NextResponse } from "next/server";
import { ingestYouTubeResource } from "@/lib/ingest/index.js";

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
  const result = await ingestYouTubeResource(url);

  if (!result.ok) {
    return NextResponse.json(result, { status: 422 });
  }

  return NextResponse.json(result);
}
