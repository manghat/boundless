import "server-only";
import { untangleTutor } from "@/lib/ai/untangle-tutor";
import { recordAiCall, sessionMayContinue } from "@/lib/learning/service";
import { landedConcepts, openRepairBeliefs, saveUntangle } from "@/lib/learning/untangle-service";
import { edgeForLearner } from "@/lib/learning/edge-finding";
import { currentRoute, runUntangle, type UntangleEvent, type UntangleState } from "@/lib/learning/untangle";

/**
 * The glue every Untangle route shares: run the engine on one event, metering
 * each model step against the session and checking its ceiling between steps,
 * then store what it produced.
 */
export async function runAndSave(
  learner: { id: string; isOwner: boolean },
  row: { id: string; rev: number; state: UntangleState },
  event: UntangleEvent,
): Promise<UntangleState> {
  const tutor = untangleTutor((call) => recordAiCall(learner.id, "untangle", call, { sessionId: row.id }));
  const openRepairs = await openRepairBeliefs(learner.id, currentRoute(row.state).map((s) => s.key));
  const { state, stores } = await runUntangle(row.state, event, {
    tutor,
    mayContinue: () => sessionMayContinue(learner, "untangle", row.id),
    outside: { openRepairs, landed: (keys) => landedConcepts(learner.id, keys) },
  });
  if (state !== row.state) await saveUntangle(learner.id, row, state, stores);
  return state;
}

/** What the learner's page sees. A wrong idea Broadly suspects (and the repair it would set) stays server-side, as with Repair Activities, and so do the right answers to Edge Finding questions still ahead. */
export function untangleView(state: UntangleState): UntangleState {
  return {
    ...state,
    ...(state.edge ? { edge: edgeForLearner(state.edge) } : {}),
    steps: state.steps.map((s) => (s.judgement ? { ...s, judgement: { ...s.judgement, misconception: null, repair: null, contrast: null } } : s)),
  };
}
