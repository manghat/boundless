import "server-only";
import { untangleTutor } from "@/lib/ai/untangle-tutor";
import { recordAiCall, sessionMayContinue } from "@/lib/learning/service";
import { landedConcepts, openRepairBeliefs, priorFactModels, saveUntangle } from "@/lib/learning/untangle-service";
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
  // Read only if a model call follows the event.
  const openRepairs = () => openRepairBeliefs(learner.id, currentRoute(row.state).map((s) => s.key));
  // Once per request, and only once there is a Route to teach: the learner model from before this session.
  const teaching = row.state.status === "context" || row.state.status === "lesson";
  const prior = teaching ? await priorFactModels(learner.id, row.state) : undefined;
  const { state, stores } = await runUntangle(row.state, event, {
    tutor,
    mayContinue: () => sessionMayContinue(learner, "untangle", row.id),
    outside: { openRepairs, landed: (keys) => landedConcepts(learner.id, keys), prior },
  });
  // An event that changes nothing and stores nothing (a report sent twice, say) saves nothing.
  if (state !== row.state || stores.length) await saveUntangle(learner.id, row, state, stores);
  return state;
}

/**
 * What the learner's page sees. A wrong idea Broadly suspects (and the repair
 * it would set) stays server-side, as with Repair Activities, and so do the
 * wrong ideas a check's options are tagged with, and the right answers to Edge
 * Finding questions still ahead. A check's right option and replies do reach
 * the page, so a wrong pick's reply shows at once.
 */
export function untangleView(state: UntangleState): UntangleState {
  return {
    ...state,
    ...(state.edge ? { edge: edgeForLearner(state.edge) } : {}),
    steps: state.steps.map((s) => {
      const options = s.teaching?.check.options;
      const teaching = options ? { ...s.teaching!, check: { ...s.teaching!.check, options: options.map((o) => ({ ...o, wrongIdea: null })) } } : s.teaching;
      const judgement = s.judgement ? { ...s.judgement, misconception: null, repair: null, contrast: null } : s.judgement;
      // A contrast's fix shows once it is answered.
      const contrast = s.contrast && s.contrast.outcome === null ? { ...s.contrast, fix: null } : s.contrast;
      return { ...s, teaching, judgement, ...(s.contrast !== undefined ? { contrast } : {}) };
    }),
  };
}
