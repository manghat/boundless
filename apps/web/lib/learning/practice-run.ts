import "server-only";
import { practiceTutor } from "@/lib/ai/practice-tutor";
import { recordAiCall, sessionMayContinue } from "@/lib/learning/service";
import { savePractice } from "@/lib/learning/practice-service";
import { runPractice, type PracticeEvent, type PracticeState } from "@/lib/learning/practice";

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
  const tutor = practiceTutor((call) => recordAiCall(learner.id, "practice", call, { sessionId: row.id }));
  const { state, stores } = await runPractice(row.state, event, {
    tutor,
    mayContinue: () => sessionMayContinue(learner, "practice", row.id),
  });
  return state !== row.state ? savePractice(learner.id, row, state, stores) : state;
}
