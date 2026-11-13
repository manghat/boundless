import { db } from "@/lib/db";
import { requireLearner } from "@/lib/learner";
import { route } from "@/lib/http";
import { assembleRecord, loadRecordRows, recordFilename } from "@/lib/learning/record-export";

/** The learner's whole record as one JSON file to keep. Guests too. */
export const GET = route(async () => {
  const learner = await requireLearner();
  const now = new Date();
  const record = assembleRecord(await loadRecordRows(db, learner.id), now);
  return new Response(JSON.stringify(record, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="${recordFilename(now)}"`,
      "cache-control": "no-store",
    },
  });
});
