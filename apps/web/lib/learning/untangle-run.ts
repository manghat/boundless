import "server-only";
import { untangleTutor } from "@/lib/ai/untangle-tutor";
import { recordAiCall, sessionMayContinue } from "@/lib/learning/service";
import { landedConcepts, openRepairBeliefs, priorFactModels, saveUntangle } from "@/lib/learning/untangle-service";
import { edgeForLearner } from "@/lib/learning/edge-finding";
import { currentRoute, runUntangle, type UntangleEvent, type UntangleState } from "@/lib/learning/untangle";
import { settleStaleHtmlBuilds, stampHtmlPending } from "@/lib/learning/untangle-html";

/**
 * The glue every Untangle route shares: run the engine on one event, metering
 * each model step against the session and checking its ceiling between steps,
 * then store what it produced. Returns the state as stored.
 */
export async function runAndSave(
  learner: { id: string; isOwner: boolean },
  row: { id: string; rev: number; state: UntangleState },
  event: UntangleEvent,
  /** `htmlBuilds`: the caller schedules generated-HTML builds (`scheduleHtmlBuilds`), so a teaching may be marked pending for one. */
  opts: { htmlBuilds?: boolean } = {},
): Promise<UntangleState> {
  const tutor = untangleTutor((call) => recordAiCall(learner.id, "untangle", call, { sessionId: row.id }), { markHtmlPending: !!opts.htmlBuilds });
  // Read only if a model call follows the event.
  const openRepairs = () => openRepairBeliefs(learner.id, currentRoute(row.state).map((s) => s.key));
  // Once per request, and only once there is a Route to teach: the learner model from before this session.
  const teaching = row.state.status === "context" || row.state.status === "lesson";
  const prior = teaching ? await priorFactModels(learner.id, row.state) : undefined;
  const ran = await runUntangle(row.state, event, {
    tutor,
    mayContinue: () => sessionMayContinue(learner, "untangle", row.id),
    outside: { openRepairs, landed: (keys) => landedConcepts(learner.id, keys), prior },
  });
  const { stores } = ran;
  // A build newly marked pending is stamped, so one cut off reads as dropped once HTML_BUILD_TIMEOUT_MS passes.
  const state = stampHtmlPending(row.state, ran.state, new Date());
  // The state as stored: a background build that landed since the read is carried into it, never reverted to pending.
  return state !== row.state ? saveUntangle(learner.id, row, state, stores) : state;
}

/**
 * What the learner's page sees. A wrong idea Broadly suspects (and the repair it would set) stays server-side, as with Repair Activities, and so do the right answers to Edge Finding questions still ahead.
 * A generated-HTML build pending past `HTML_BUILD_TIMEOUT_MS` reads as dropped (`timeout`).
 */
export function untangleView(stored: UntangleState, now = new Date()): UntangleState {
  const state = settleStaleHtmlBuilds(stored, now);
  return {
    ...state,
    ...(state.edge ? { edge: edgeForLearner(state.edge) } : {}),
    steps: state.steps.map((s) => (s.judgement ? { ...s, judgement: { ...s.judgement, misconception: null, repair: null, contrast: null } } : s)),
  };
}
