import "server-only";
import { untangleTutor } from "@/lib/ai/untangle-tutor";
import { recordAiCall, searchRoomFor, sessionMayContinue } from "@/lib/learning/service";
import { landedConcepts, openRepairBeliefs, priorFactModels, saveUntangle } from "@/lib/learning/untangle-service";
import { edgeForLearner } from "@/lib/learning/edge-finding";
import { currentRoute, runUntangle, type UntangleEvent, type UntangleState } from "@/lib/learning/untangle";
import { settleStaleHtmlBuilds, stampHtmlPending } from "@/lib/learning/untangle-html";
import { loadLearnerContext, placeAdditions, withdrawAdditions } from "@/lib/learning/learner-context-service";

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
  const tutor = untangleTutor((call) => recordAiCall(learner.id, "untangle", call, { sessionId: row.id }), {
    markHtmlPending: !!opts.htmlBuilds,
    maySearch: () => searchRoomFor(learner),
    learnerContext: () => loadLearnerContext(learner.id),
  });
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
  const stamped = stampHtmlPending(row.state, ran.state, new Date());
  // What the judge heard the learner say of themselves: offered under the reply, or added if they allowed it.
  const steps = await placeAdditions(learner.id, { kind: "untangle", id: row.id }, stamped.steps);
  const state = steps === stamped.steps ? stamped : { ...stamped, steps };
  // An event that changes nothing and stores nothing (a report sent twice, say) saves nothing.
  // Otherwise the state as stored: a background build that landed since the read is carried into it, never reverted to pending.
  if (state === row.state && !stores.length) return state;
  return saveUntangle(learner.id, row, state, stores).catch(async (err) => {
    await withdrawAdditions(learner.id, row.state.steps, state.steps);
    throw err;
  });
}

/**
 * What the learner's page sees. A wrong idea Broadly suspects (and the repair
 * it would set) stays server-side, as with Repair Activities, and so do the
 * wrong ideas a check's options are tagged with, the right answers to Edge
 * Finding questions still ahead, and what the search found (each Fact carries its page). A check's right option and replies do reach
 * the page, so a wrong pick's reply shows at once. A generated-HTML build
 * pending past `HTML_BUILD_TIMEOUT_MS` reads as dropped (`timeout`).
 */
export function untangleView(stored: UntangleState, now = new Date()): UntangleState {
  const { sources: _sources, ...state } = settleStaleHtmlBuilds(stored, now);
  return {
    ...state,
    ...(state.edge ? { edge: edgeForLearner(state.edge) } : {}),
    // So does the wrong idea a goal read named (#307).
    ...(state.goal ? { goal: state.goal.map((g) => (g.read ? { ...g, read: { ...g.read, misconception: null } } : g)) } : {}),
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
