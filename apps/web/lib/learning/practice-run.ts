import "server-only";
import { practiceTutor } from "@/lib/ai/practice-tutor";
import { recordAiCall, sessionMayContinue } from "@/lib/learning/service";
import { savePractice } from "@/lib/learning/practice-service";
import { runPractice, type PracticeEvent, type PracticeState } from "@/lib/learning/practice";
import { loadLearnerContext, placeAdditions, withdrawAdditions } from "@/lib/learning/learner-context-service";

/**
 * The glue every practice route shares: run the engine on one event, metering
 * each model step against the session and checking its ceiling between steps,
 * then store what it produced.
 */
export async function runAndSavePractice(
  learner: { id: string; isOwner: boolean },
  row: { id: string; rev: number; state: PracticeState },
  event: PracticeEvent,
): Promise<PracticeState> {
  const tutor = practiceTutor((call) => recordAiCall(learner.id, "practice", call, { sessionId: row.id }), () => loadLearnerContext(learner.id));
  const ran = await runPractice(row.state, event, {
    tutor,
    mayContinue: () => sessionMayContinue(learner, "practice", row.id),
  });
  const items = await placeAdditions(learner.id, { kind: "practice", id: row.id }, ran.state.items);
  const state = items === ran.state.items ? ran.state : { ...ran.state, items };
  if (state === row.state) return state;
  return savePractice(learner.id, row, state, ran.stores).catch(async (err) => {
    await withdrawAdditions(learner.id, row.state.items, state.items);
    throw err;
  });
}
