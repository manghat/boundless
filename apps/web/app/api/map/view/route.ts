import { NextResponse } from "next/server";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { readMapView } from "@/lib/learning/map-view";
import { saveMapView } from "@/lib/learning/map-service";

/** Remember how the learner looks at their whole map: the lens and the tuning drawer. A view preference, never map data. */
export const PUT = route(async (req: Request) => {
  const learner = await requireLearner();
  const view = readMapView(await req.json().catch(() => null));
  return NextResponse.json(await saveMapView(learner.id, view));
});
