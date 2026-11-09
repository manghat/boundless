import "server-only";
import { after } from "next/server";
import { db } from "@/lib/db";
import { commonGroundOps } from "@/lib/ai/common-ground";
import { rebuildLive } from "./common-ground-trigger";

/**
 * Schedule a live Common Ground rebuild once the response is sent (`after()`),
 * never on the learner's path. Pass it to `saveUnderstanding` from a request;
 * it fires only for a video's first ready understanding. Dropped when another
 * rebuild holds the lease; a failure is only logged (its row is marked failed).
 * Never throws: the learner's save must not fail because of it.
 */
export function scheduleCommonGroundRebuild() {
  try {
    after(async () => {
      try {
        await rebuildLive(db, commonGroundOps());
      } catch (err) {
        console.error("[common-ground] rebuild failed", err);
      }
    });
  } catch (err) {
    console.error("[common-ground] rebuild not scheduled", err);
  }
}
