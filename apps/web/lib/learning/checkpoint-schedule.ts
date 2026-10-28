import "server-only";
import { after } from "next/server";
import { db } from "@/lib/db";
import { embedIdeas, judgeSameIdeas } from "@/lib/ai/same-idea";
import { tutor } from "@/lib/ai/tutor";
import { runCheckpoint, type CheckpointOps } from "./checkpoint";
import { recordAiCall } from "./service";

/**
 * Schedule a background checkpoint for the learner, to run once the response
 * is sent (`after()`), never on their path. Call it when a session closes and
 * on the learner's next visit; no cron or worker. A failed batch is only
 * logged: its provisional ideas stay the to-do list for the next checkpoint.
 */
export function scheduleCheckpoint(learnerId: string) {
  after(async () => {
    const ops: CheckpointOps = {
      embeddingModel: tutor().embeddingId,
      embed: embedIdeas,
      judge: judgeSameIdeas,
      record: (id, kind, call) => recordAiCall(id, kind, call),
    };
    try {
      await runCheckpoint(db, learnerId, ops);
    } catch (err) {
      console.error("checkpoint failed", err);
    }
  });
}
