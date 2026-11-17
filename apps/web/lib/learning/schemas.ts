/**
 * The learning contract.
 *
 * These schemas are the shared language between the AI, the database, and the
 * UI. Every generated structure is validated against them, every persisted
 * JSON column is typed by them, and every component renders from them.
 *
 * Vocabulary follows GLOSSARY.md: learners pursue Learning Outcomes, use
 * Learning Resources, and build an evolving Learning Map. We never grade —
 * progress states describe movement, not pass/fail.
 *
 * `.describe()` strings are read by the model, so they are written as
 * instructions.
 */
import { z } from "zod";
import { interactive as kitInteractive, type Interactive } from "@/lib/interactives/schema";
import { wireInteractive } from "@/lib/interactives/wire";

/** The interactive (spec #244): a widget-kit spec a teaching may carry. The kit in `lib/interactives` is its home; this is the contract's name for it. */
export const interactive = kitInteractive;
export type { Interactive };

// ---------------------------------------------------------------------------
// Shared vocabularies
// ---------------------------------------------------------------------------

export const bloomLevel = z.enum(["remember", "understand", "apply", "analyze", "evaluate", "create"]);
export type BloomLevel = z.infer<typeof bloomLevel>;

export const relationshipType = z.enum(["prerequisite", "part-of", "supports", "adjacent-to", "next-level"]);
export type RelationshipType = z.infer<typeof relationshipType>;

export const confidenceSignal = z
  .enum(["tentative", "fairly-sure", "confident"])
  .describe("How sure you are, in learner-friendly terms. Use 'tentative' when evidence in the resource is thin.");
export type ConfidenceSignal = z.infer<typeof confidenceSignal>;

// ---------------------------------------------------------------------------
// 1. Resource Understanding — produced by watching the resource itself
// ---------------------------------------------------------------------------

export const segmentKind = z.enum([
  "intro",
  "concept",
  "demonstration",
  "worked-example",
  "recap",
  "tangent",
  "sponsor",
  "outro",
]);
export type SegmentKind = z.infer<typeof segmentKind>;

export const resourceConcept = z.object({
  id: z.string().describe("Stable kebab-case slug, e.g. 'gradient-descent'. Unique within this resource."),
  label: z.string().describe("Short noun phrase, 1-4 words, as a learner would say it."),
  description: z.string().describe("One plain-language sentence explaining the concept."),
  role: z.enum(["core", "supporting", "assumed"]).describe("'assumed' = the resource relies on it without teaching it."),
});
export type ResourceConcept = z.infer<typeof resourceConcept>;

/** A Fact: one single true statement a segment establishes, under one of the resource's concepts. */
export const resourceFact = z.object({
  id: z.string().describe("Stable kebab-case slug, unique across the whole resource, e.g. 'sigmoid-squashes-into-zero-one'."),
  conceptId: z.string().describe("The id from `concepts` this Fact belongs to."),
  statement: z.string().describe("One plain, self-contained true sentence, as the video establishes it. No hedging, no 'the video says'."),
});
export type ResourceFact = z.infer<typeof resourceFact>;

/** A reasoning chain: these premise Facts, taken together, give the conclusion Fact. */
export const reasoningChain = z.object({
  premises: z.array(z.string()).describe("Fact ids from this resource that together lead to the conclusion. One to four."),
  conclusion: z.string().describe("The Fact id the premises lead to. Never one of the premises."),
});
export type ReasoningChain = z.infer<typeof reasoningChain>;

export const resourceSegment = z.object({
  start: z.number().describe("Start time in whole seconds."),
  end: z.number().describe("End time in whole seconds."),
  title: z.string().describe("3-7 word title for this stretch of the resource."),
  summary: z.string().describe("One or two sentences on what is taught or shown."),
  kind: segmentKind,
  conceptIds: z.array(z.string()).describe("Ids from `concepts` this segment teaches or shows."),
  onScreen: z
    .string()
    .nullable()
    .describe("What is visually shown that the audio alone would miss (diagram, code, animation, demo). Null if talking-head."),
  /** Absent on understandings from before Facts existed; they gain them lazily (see `lib/learning/facts.ts`). */
  facts: z.array(resourceFact).optional().describe("The Facts this segment establishes, 0-5. Empty for intros, outros and asides."),
  chains: z
    .array(reasoningChain)
    .optional()
    .describe("Reasoning the segment walks through: premises ⇒ conclusion, over Fact ids. Empty when it only states things."),
});
export type ResourceSegment = z.infer<typeof resourceSegment>;

export const outcomeCandidate = z.object({
  id: z.string().describe("Kebab-case slug."),
  label: z
    .string()
    .describe("A capability the learner could gain, starting with a verb: 'Explain why…', 'Build a…', 'Debug…'. Under 14 words."),
  bloom: bloomLevel,
  support: z
    .enum(["supported", "extension"])
    .describe("'supported' = this resource substantially gets the learner there. 'extension' = worth pursuing but needs more than this resource."),
  payoff: z.string().describe("Second person, concrete: what the learner will be able to do afterwards. One sentence."),
  rationale: z.string().describe("Why this resource fits (or only partly fits) this outcome. One sentence."),
});
export type OutcomeCandidate = z.infer<typeof outcomeCandidate>;

export const resourceUnderstanding = z.object({
  oneLiner: z.string().describe("A single vivid sentence capturing what this resource is really about."),
  summary: z.string().describe("Two to three sentences: what it teaches, how, and for whom."),
  level: z.enum(["introductory", "intermediate", "advanced"]),
  style: z.string().describe("How it teaches, e.g. 'animated visual explainer', 'live-coding walkthrough', 'lecture with slides'."),
  concepts: z.array(resourceConcept).describe("5-14 concepts, ordered by first appearance."),
  relations: z
    .array(z.object({ from: z.string(), to: z.string(), type: relationshipType }))
    .describe("Typed relationships between concept ids. 'prerequisite': from must be understood before to."),
  segments: z.array(resourceSegment).describe("Contiguous, non-overlapping segments covering the full resource, 45s-4min each."),
  outcomeCandidates: z.array(outcomeCandidate).describe("4-6 candidates: mostly 'supported', at least one 'extension'. Spread across Bloom levels."),
});
export type ResourceUnderstanding = z.infer<typeof resourceUnderstanding>;

// ---------------------------------------------------------------------------
// 2. Learner Calibration — the starting point, never a test
// ---------------------------------------------------------------------------

/**
 * Familiarity is the starting point. `intent` is retired (Outcome Purpose
 * replaces it; old rows keep theirs), and `path` becomes an optional
 * workspace preference (spec #254).
 */
export const calibration = z.object({
  familiarity: z.enum(["new", "heard-of-it", "used-it", "teach-it"]),
  intent: z.enum(["curious", "for-work", "build-something", "teach-others"]).optional(),
  path: z.enum(["just-the-essentials", "thorough", "hands-on"]).optional(),
});
export type Calibration = z.infer<typeof calibration>;

// ---------------------------------------------------------------------------
// 3. Outcome Plan — fit, map, gaps, queue, challenges for one attachment
// ---------------------------------------------------------------------------

export const segmentFit = z.enum(["core", "useful", "skip"]);
export type SegmentFit = z.infer<typeof segmentFit>;

export const mapNodeRole = z.enum(["goal", "core", "prerequisite", "supporting", "next-level"]);
export type MapNodeRole = z.infer<typeof mapNodeRole>;

export const mapNode = z.object({
  id: z.string().describe("Kebab-case slug. Reuse an existing map node id when the concept is the same."),
  label: z.string().describe("1-4 words."),
  description: z.string().describe("One sentence, framed around this outcome."),
  role: mapNodeRole.describe("Exactly one node has role 'goal' and represents the outcome itself."),
  bloom: bloomLevel,
  coverage: z
    .enum(["covered", "partial", "not-covered"])
    .describe("How well THIS resource covers the node for this outcome."),
});
export type MapNode = z.infer<typeof mapNode>;

export const mapEdge = z.object({
  from: z.string(),
  to: z.string(),
  type: relationshipType,
});
export type MapEdge = z.infer<typeof mapEdge>;

export const gapType = z.enum(["prerequisite", "coverage", "transfer", "evidence", "next-level"]);
export type GapType = z.infer<typeof gapType>;

export const learningGap = z.object({
  id: z.string(),
  nodeId: z.string().nullable().describe("Map node this gap blocks, if any."),
  type: gapType,
  title: z.string().describe("Short, non-judgemental: 'Matrix multiplication intuition', not 'You lack…'."),
  description: z.string().describe("What is missing and why it matters for the outcome. One or two sentences."),
  closureTarget: z.string().describe("What would close this gap, concretely."),
  resourceCriteria: z.string().nullable().describe("What kind of resource would help, if another resource is needed. Null if a challenge can close it."),
});
export type LearningGap = z.infer<typeof learningGap>;

export const queueItem = z.object({
  id: z.string(),
  kind: z.enum(["watch", "skip-ahead", "reflect", "create", "explore", "repair"]),
  title: z.string().describe("Imperative and specific, under 10 words."),
  why: z.string().describe("One warm, candid sentence on why this is next for this learner."),
  segmentIndex: z.number().nullable().describe("Index into the resource's segments when the item is about a segment."),
  nodeIds: z.array(z.string()),
  gapId: z.string().nullable(),
  challengeId: z.string().nullable(),
  minutes: z.number().describe("Honest time estimate in minutes."),
});
export type QueueItem = z.infer<typeof queueItem>;

export const challenge = z.object({
  id: z.string(),
  kind: z.enum(["explain-back", "apply", "create", "critique"]),
  title: z.string().describe("Inviting, payoff-driven, never school-like. Under 8 words."),
  prompt: z.string().describe("The challenge, addressed to the learner, achievable in 5-15 minutes."),
  payoff: z.string().describe("What finishing this proves to the learner themselves."),
  nodeIds: z.array(z.string()),
  rubric: z.array(z.string()).describe("3-4 things strong evidence would show. Phrased as observable qualities."),
});
export type Challenge = z.infer<typeof challenge>;

/** Where a challenge comes from: an Outcome Plan, a Follow-up Challenge, or a Repair Activity re-check. */
export const challengeSource = z.enum(["plan", "follow-up", "repair"]);
export type ChallengeSource = z.infer<typeof challengeSource>;

/** A Follow-up Challenge as generated: the server fills in its id and node. */
export const transferChallenge = challenge.omit({ id: true, nodeIds: true }).extend({
  prompt: z.string().describe("The same idea in a new situation the learner hasn't seen, addressed to them, achievable in 5-10 minutes."),
});
export type TransferChallenge = z.infer<typeof transferChallenge>;

const segmentNodeIds = z
  .array(z.string())
  // No min/max: bounds beside the rest of the plan risk Gemini's "invalid argument".
  .describe("Ids of the map nodes this segment teaches, from `map.nodes`. Empty when it teaches none of them, e.g. intros and skips.");

/**
 * One segment's call in a plan. `nodeIds` comes before `guidance` so a
 * streaming reader knows the ids are whole once guidance starts. Plans made
 * before it was asked for (PLAN_PROMPT_VERSION < 2.5.0) don't have it.
 */
const planSegment = z.object({
  index: z.number().describe("Index into the resource's segments. One entry per segment, in order."),
  fit: segmentFit,
  nodeIds: segmentNodeIds.optional(),
  guidance: z.string().describe("What to notice or do while watching, for THIS outcome. One sentence. For skips, why it is safe to skip."),
});

export const outcomePlan = z.object({
  fit: z.object({
    verdict: z.enum(["strong", "partial", "low"]),
    headline: z.string().describe("One candid sentence a friend would say, e.g. 'About a third of this is gold for you.'"),
    rationale: z.string().describe("Two sentences grounded in the resource and the learner's calibration."),
    confidence: confidenceSignal,
    salvage: z.string().nullable().describe("Required when verdict is partial or low: how to still get value."),
  }),
  segments: z.array(planSegment).describe("Exactly one entry per resource segment."),
  map: z.object({ nodes: z.array(mapNode), edges: z.array(mapEdge) }),
  gaps: z.array(learningGap).describe("0-5 gaps, most important first."),
  queue: z.array(queueItem).describe("4-8 ordered next actions mixing watching, skipping, reflecting and creating."),
  challenges: z.array(challenge).describe("2-3 evidence challenges at increasing Bloom levels."),
});
export type OutcomePlan = z.infer<typeof outcomePlan>;

/** The plan as the planner must write it: every segment names the map nodes it teaches. Stored plans are read with `outcomePlan`. */
export const generatedOutcomePlan = outcomePlan.extend({
  segments: z.array(planSegment.extend({ nodeIds: segmentNodeIds })).describe("Exactly one entry per resource segment."),
});

// ---------------------------------------------------------------------------
// 4. Evidence Assessment — a reasoned read, never a grade
// ---------------------------------------------------------------------------

export const progressState = z.enum(["not-yet", "in-view", "engaged", "demonstrated"]);
export type ProgressState = z.infer<typeof progressState>;

export const evidenceAssessment = z.object({
  headline: z.string().describe("One warm, specific sentence about what the learner showed."),
  demonstrated: z
    .array(
      z.object({
        nodeId: z.string(),
        strength: z.enum(["emerging", "solid", "strong"]),
        quote: z.string().describe("A short verbatim phrase from the learner that shows it."),
      }),
    )
    .describe("Only nodes the learner actually showed understanding of. Empty is fine."),
  rubric: z.array(
    z.object({
      criterion: z.string(),
      status: z.enum(["shown", "partly", "not-yet"]),
      note: z.string().describe("One sentence, specific to what they wrote."),
    }),
  ),
  misconceptions: z
    .array(
      z.object({
        nodeId: z.string().nullable(),
        belief: z.string().describe("The suspected mistaken understanding, stated neutrally."),
        repair: z.string().describe("A positive, concrete activity that would revise it."),
      }),
    )
    .describe("Suspected misconceptions only when the learner's words point to one."),
  proposedUpdates: z
    .array(z.object({ nodeId: z.string(), to: progressState, reason: z.string() }))
    .describe("Map updates the learner can accept. Only propose 'demonstrated' for solid or strong evidence."),
  nextStep: z.string().describe("The single most useful thing to do next."),
});
export type EvidenceAssessment = z.infer<typeof evidenceAssessment>;

// ---------------------------------------------------------------------------
// 5. Resource Candidates — what the Gap-Closing Finder offers an Exploration Pocket
// ---------------------------------------------------------------------------

export const candidateVerdict = z
  .enum(["closes", "partly", "no"])
  .describe(
    "Does this video close THIS gap? 'closes' = watching the window would close it. 'partly' = it gets the learner meaningfully closer, with a caveat. 'no' = it doesn't, however good it is otherwise.",
  );
export type CandidateVerdict = z.infer<typeof candidateVerdict>;

export const topicPace = z
  .enum(["settled", "evolving", "fast-moving"])
  .describe("How quickly this topic changes. 'settled' = maths, fundamentals. 'fast-moving' = tools, APIs, products that change yearly.");
export type TopicPace = z.infer<typeof topicPace>;

/** What a quick, focused watch of one video concludes about one gap. */
export const candidateCheck = z.object({
  verdict: candidateVerdict,
  start: z.number().describe("Start of the stretch worth watching for this gap, in whole seconds."),
  end: z.number().describe("End of that stretch, in whole seconds. Usually 2-15 minutes after start, never the whole video unless it is short."),
  headline: z
    .string()
    .describe("One candid sentence a friend would say about this video for this gap, naming the moment, e.g. 'The six minutes from 3:10 are exactly the intuition you're missing.'"),
  provenance: z
    .string()
    .describe("Why Broadly is suggesting it: which part of what the learner is looking for it matches, and how. One sentence."),
  pace: topicPace,
  freshnessNote: z
    .string()
    .nullable()
    .describe("Only when the topic moves fast or the video looks dated: what may have changed since. Null otherwise."),
  confidence: confidenceSignal,
});
export type CandidateCheck = z.infer<typeof candidateCheck>;

/**
 * A Resource Candidate as stored and shown: the video as found, plus the
 * check that let it through. Never carries verdict 'no' — those are dropped.
 */
export const resourceCandidate = z.object({
  id: z.string(),
  resource: z.object({
    provider: z.literal("youtube"),
    externalId: z.string(),
    url: z.string(),
    title: z.string(),
    author: z.string().nullable(),
    thumbnailUrl: z.string(),
    durationSeconds: z.number().nullable(),
  }),
  verdict: candidateVerdict,
  window: z.object({ start: z.number(), end: z.number() }),
  headline: z.string(),
  provenance: z.string(),
  freshness: z.object({
    /** ISO date the video was published, when YouTube tells us. */
    publishedAt: z.string().nullable(),
    pace: topicPace,
    note: z.string().nullable(),
  }),
  confidence: confidenceSignal,
  /** On a candidate from a Route stop's go deeper: the stop, as its Attachment Focus. */
  routeFocus: z.object({ title: z.string(), closureTarget: z.string(), nodeId: z.string() }).optional(),
});
export type ResourceCandidate = z.infer<typeof resourceCandidate>;

/** Where a Resource Candidate came from: the Gap-Closing Finder, or a Route stop's go deeper. Never shown to learners. */
export const candidateOrigin = z.enum(["gap", "route"]);
export type CandidateOrigin = z.infer<typeof candidateOrigin>;

export const candidateStatus = z.enum(["offered", "attached", "dismissed"]);
export type CandidateStatus = z.infer<typeof candidateStatus>;

/**
 * Why a resource was attached, when it came from a Resource Candidate: to
 * close one gap, by watching one window of it. Gap ids are only unique within
 * one plan, so the gap is named together with the attachment whose plan
 * raised it. The gap itself is copied in so the focus survives a re-plan.
 *
 * A candidate found for a Repair Activity has no source attachment: its
 * `repairId` is set, `gapId` holds the repair's id, and `gap` describes the
 * idea being revised.
 */
export const attachmentFocus = z.object({
  sourceAttachmentId: z.string().nullable(),
  repairId: z.string().nullable().optional(),
  gapId: z.string(),
  candidateId: z.string().nullable(),
  gap: z.object({ title: z.string(), closureTarget: z.string(), nodeId: z.string().nullable() }),
  window: z.object({ start: z.number(), end: z.number() }),
});
export type AttachmentFocus = z.infer<typeof attachmentFocus>;

// ---------------------------------------------------------------------------
// Persisted learner-owned state (not AI generated)
// ---------------------------------------------------------------------------

/** A Repair Activity is open until a re-check shows the node, or the learner says it's cleared up. */
export const repairStatus = z.enum(["open", "cleared"]);
export type RepairStatus = z.infer<typeof repairStatus>;
export const repairClearedBy = z.enum(["recheck", "learner"]);
export type RepairClearedBy = z.infer<typeof repairClearedBy>;

/**
 * A Follow-up Challenge is scheduled until the learner settles its read: done
 * when the node held up, reopened when the learner moved it back to engaged
 * (it is scheduled again once they show it anew).
 */
export const followUpStatus = z.enum(["scheduled", "done", "reopened"]);
export type FollowUpStatus = z.infer<typeof followUpStatus>;

/** nodeId -> current progress state + the evidence that moved it */
export const mapProgress = z.record(
  z.string(),
  z.object({
    state: progressState,
    evidenceIds: z.array(z.string()),
    updatedAt: z.string(),
    /** Set when the learner counted progress shown in another outcome (Concept Ledger carry-over). */
    carriedFrom: z.object({ outcomeId: z.string(), outcomeLabel: z.string() }).optional(),
    /** Set when a Follow-up Challenge showed a demonstrated node still holds: the latest round that held. */
    heldUp: z.object({ round: z.number(), at: z.string() }).optional(),
  }),
);
export type MapProgress = z.infer<typeof mapProgress>;

/** The states the Concept Ledger records: only movement the learner accepted. */
export const ledgerState = z.enum(["engaged", "demonstrated"]);
export type LedgerState = z.infer<typeof ledgerState>;

/** Watched time ranges in seconds, merged and sorted. */
export const coverageRanges = z.array(z.tuple([z.number(), z.number()]));
export type CoverageRanges = z.infer<typeof coverageRanges>;

// ---------------------------------------------------------------------------
// Untangle: teaching with no video. Model output is flat; Gemini enforces
// min/maxItems but not string lengths.
// ---------------------------------------------------------------------------

export const gut = z.enum(["guessing", "think-so", "sure"]);
export type Gut = z.infer<typeof gut>;

/** A Check's plain call about the answer, never the learner. "edge" is the call for "I don't know". */
export const verdict = z.enum(["it", "partly", "notquite", "edge"]);
export type Verdict = z.infer<typeof verdict>;

/** What the learner can press instead of answering: Explain it differently, Show me an example, Let me play with it, I'm lost, Move on anyway. */
export const learnerControl = z.enum(["differently", "example", "play", "lost", "move-on"]);
export type LearnerControl = z.infer<typeof learnerControl>;

/** The controls that ask for another way in, as opposed to moving on: a re-teach follows (or, on I'm lost, a detour). */
export const learnerAsk = learnerControl.exclude(["move-on"]);
export type LearnerAsk = z.infer<typeof learnerAsk>;

/** How the page labels each control. */
export const LEARNER_CONTROL_LABEL: Record<LearnerControl, string> = {
  differently: "Explain it differently",
  example: "Show me an example",
  play: "Let me play with it",
  lost: "I'm lost",
  "move-on": "Move on anyway",
};

/** Why a learner reports a problem with a check or a teaching (Report a problem). */
export const problemReason = z.enum(["unclear", "my-answer-was-right", "teaching-wrong", "other"]);
export type ProblemReason = z.infer<typeof problemReason>;

/** How the page labels each reason. */
export const PROBLEM_REASON_LABEL: Record<ProblemReason, string> = {
  unclear: "The question is unclear",
  "my-answer-was-right": "My answer was right",
  "teaching-wrong": "The teaching is wrong",
  other: "Something else",
};

/** What a report is about: a step's check, or its teaching. */
export const problemAbout = z.enum(["check", "teaching"]);
export type ProblemAbout = z.infer<typeof problemAbout>;

/** A Fact's Grounding: the page it rests on. The same shape names a stop's go-deeper page and each page a search found. */
export const grounding = z.object({ url: z.string(), title: z.string() });
export type Grounding = z.infer<typeof grounding>;

const factWords = z.object({
  slug: z.string().describe("Kebab-case, unique within the Route."),
  statement: z.string().describe("One true claim, in plain words, that this step teaches."),
  premises: z.array(z.string()).describe("Slugs of earlier Facts on this Route this one rests on. Empty if none."),
  hunch: z.string().describe("A question asked before teaching, inviting a guess at this Fact. Concrete, never a trick, and never containing or implying its answer."),
  hunchOptions: z
    .array(z.string())
    .max(4)
    .optional()
    .describe("2-4 short guesses to offer for the hunch, alike in length and form, none marked right: the likeliest real guesses, never all/none of the above."),
});

/**
 * A Fact on a stored Route. A missing `grounding` means it was planned before
 * Grounding and shows no tap; null means ungrounded. `exact`: its truth turns
 * on precise detail, so an ungrounded one is never taught.
 */
export const routeFact = factWords.extend({ grounding: grounding.nullable().optional(), exact: z.boolean().optional() });
export type RouteFact = z.infer<typeof routeFact>;

const stopWords = z.object({
  key: z.string().describe("Kebab-case concept slug. Reuse a known concept's key when it is the same idea."),
  label: z.string().describe("Short concept name, 1-4 words."),
  definition: z.string().describe("A neutral one-sentence definition that holds outside this goal."),
  why: z.string().describe("Why this stop is on the Route, in one warm sentence."),
  role: z.enum(["prerequisite", "core"]),
});

/** A stop on a stored Route. `goDeeper`: the best page to take the stop further, shown once at its end; a stop may have none. */
export const routeStop = stopWords.extend({ facts: z.array(routeFact).min(1).max(3).describe("1-3 Facts taught at this stop, in order."), goDeeper: grounding.nullable().optional() });
export type RouteStop = z.infer<typeof routeStop>;

/** A Fact as the model plans it: a page number from the numbered list, never a URL. Code maps it to the page. */
const plannedFact = factWords.extend({
  grounding: z.number().nullable().describe("The number of the page whose search text supports this Fact, or null when none does."),
  exact: z.boolean().describe("True when the Fact's truth turns on precise detail: notation, a move or command sequence, a number, a name or a date."),
});

/**
 * No min or max on `facts`: with the page fields, the whole Route schema is more
 * than Gemini accepts with them (a bare 400). `groundedStops` holds the limit.
 */
const plannedStop = stopWords.extend({
  facts: z.array(plannedFact).describe("1-3 Facts taught at this stop, in order."),
  goDeeper: z.number().nullable().describe("The number of the best page to take this stop further, in any format, or null when none fits."),
});
export type PlannedStop = z.infer<typeof plannedStop>;

/**
 * A question or doubt the learner raised while thinking out loud ("wait, why
 * does…?", "I don't get how…"). Broadly answers one about this step on the
 * spot, says where one about a later stop comes up, and keeps one that points
 * somewhere new as a wondering they can untangle next.
 */
export const askedQuestion = z.object({
  question: z.string().describe("The question or doubt in the learner's own words, lightly tidied into one question. Never invented."),
  about: z
    .enum(["this-step", "later", "elsewhere"])
    .describe("this-step: about the Fact being checked or the teaching just given. later: something a later stop on this Route covers. elsewhere: a real question this Route will not answer, a new direction."),
  answer: z.string().nullable().describe("For this-step only: a direct answer in one or two plain sentences, true and consistent with the teaching. Never gives away the check's answer when the check is still open. Else null."),
  stop: z.string().nullable().describe("For later only: the label of the stop on the Route where it comes up, exactly as listed. Else null."),
});
export type AskedQuestion = z.infer<typeof askedQuestion>;

const asked = z
  .array(askedQuestion)
  .optional()
  .describe("Every genuine question or doubt in the learner's thinking or answer, at most three, most important first. Not rhetorical asides or self-corrections ('wait, no, it's…'). Empty when there are none.");

export const plannedRoute = z.object({
  stops: z.array(plannedStop).min(1).max(7).describe("The shortest path of concept stops from where this learner is to the goal, in teaching order."),
  asked: z
    .array(askedQuestion)
    .optional()
    .describe("Questions or doubts in the learner's Edge Finding thinking, at most three. about: \"later\" when a stop on this Route answers it (name the stop's label), \"elsewhere\" when this Route won't. Never \"this-step\" here. Empty when there are none."),
});
export type PlannedRoute = z.infer<typeof plannedRoute>;

/** A foundation stop planned beneath a Fact that isn't landing. */
export const plannedFoundation = z.object({
  stop: plannedStop.describe("One prerequisite stop: the missing piece beneath the Fact, as plain as the learner needs, with 1-2 Facts."),
});

/**
 * What a grounded search found: its pages, in the order they're numbered (from
 * 1), and the search's text, each passage with the pages it was drawn from. A
 * Fact is grounded on a page only when a passage drawn from it supports the Fact.
 */
export const routeSources = z.object({
  pages: z.array(grounding),
  passages: z.array(z.object({ text: z.string(), pages: z.array(z.number().int()) })),
});
export type RouteSources = z.infer<typeof routeSources>;

/** One fact-check pass over a planned Route: only the Facts with a problem are listed. */
export const factCheck = z.object({
  corrections: z
    .array(
      z.object({
        slug: z.string().describe("The slug of the Fact with a problem, exactly as given."),
        problem: z.string().describe("What is wrong or misleading, in one sentence."),
        statement: z.string().nullable().describe("The corrected statement, as plain and short as the original; null when no true version of it belongs on this Route."),
        hunch: z.string().nullable().describe("A corrected hunch question when the hunch carries the same error; null to keep it."),
      }),
    )
    .describe("Empty when every Fact and number is correct."),
  leakingHunches: z
    .array(
      z.object({
        slug: z.string().describe("The slug of the Fact whose hunch gives its answer away, exactly as given."),
        hunch: z.string().describe("The hunch rewritten as a concrete question that invites a real guess, containing and implying no answer."),
        options: z.array(z.string()).max(4).optional().describe("2-4 short guesses to offer for the rewritten hunch, alike in length and form."),
      }),
    )
    .describe("Hunches that contain or plainly imply their own answer, rewritten. Empty when every hunch is fair."),
  groundings: z
    .array(
      z.object({
        slug: z.string().describe("The slug of the Fact to change, exactly as given."),
        grounding: z.number().nullable().describe("The number of the page whose search text supports the Fact, or null when none does."),
        exact: z.boolean().describe("Whether the Fact's truth turns on precise detail: notation, a move or command sequence, a number, a name or a date."),
      }),
    )
    .optional()
    .describe("Only the Facts whose grounding or exact mark should change. Empty when every one is right."),
});
export type FactCheck = z.infer<typeof factCheck>;

/** One option on an Edge Finding question as the model writes it: no reply, since Edge Finding never answers back. */
export const edgeOption = z.object({
  wrongIdea: z.string().nullable().describe("For a wrong option, the wrong idea it stands for, named first in a few plain words; null on the right one."),
  text: z.string().describe("The option, written from its wrong idea (or from the Fact, on the right one)."),
});

/** One Edge Finding question, as the model writes it: multiple choice on one Fact that only a learner who holds it gets right. "I don't know" is always offered beside the options. */
export const plannedEdgeQuestion = z.object({
  factSlug: z.string().describe("Kebab-case slug of the Fact this question probes, unique across the plan."),
  fact: z.string().describe("The Fact probed, one true claim in plain words."),
  question: z.string().describe("A concrete question whose answer shows whether the learner holds the Fact. Never a trick."),
  options: z
    .array(edgeOption)
    .min(2)
    .max(4)
    .describe("2-4 options, alike in length and grammar: the right one, and one per real wrong idea, each tagged with it. Three or four wherever that many real wrong ideas exist."),
  answer: z.number().int().describe("Index into options of the right one."),
});
export type PlannedEdgeQuestion = z.infer<typeof plannedEdgeQuestion>;

/**
 * One Edge Finding question as stored and asked: the options as text, in
 * shuffled order, with `wrongIdeas` beside them (null at the right one).
 * `wrongIdeas` is absent on a plan from before options were tagged.
 */
export const edgeQuestion = plannedEdgeQuestion.extend({
  options: z.array(z.string()).min(2).max(4),
  wrongIdeas: z.array(z.string().nullable()).optional(),
});
export type EdgeQuestion = z.infer<typeof edgeQuestion>;

/** A part of the goal Edge Finding locates the learner's edge on. A part is a concept, like a Route stop. */
export const edgePart = z.object({
  key: z.string().describe("Kebab-case concept slug. Reuse a known concept's key when it is the same idea."),
  label: z.string().describe("Short concept name, 1-4 words."),
  definition: z.string().describe("A neutral one-sentence definition that holds outside this goal."),
  why: z.string().describe("Why this part matters to the goal, in one warm sentence."),
  role: z.enum(["prerequisite", "core"]),
  questions: z.array(edgeQuestion).min(1).max(2).describe("First a foundation question, then a harder one."),
});
export type EdgePart = z.infer<typeof edgePart>;

export const plannedEdgePart = edgePart.extend({
  questions: z.array(plannedEdgeQuestion).min(1).max(2).describe("First a foundation question, then a harder one."),
});
export type PlannedEdgePart = z.infer<typeof plannedEdgePart>;

/** The Edge Finding plan as the model writes it. */
export const edgePlan = z.object({
  parts: z.array(plannedEdgePart).min(1).max(4).describe("The parts of the goal, foundations first."),
});
export type EdgePlan = z.infer<typeof edgePlan>;

/**
 * The closed set of ways to teach a Fact, in the order a re-teach reaches for
 * them: a worked example with numbers, an interactive to operate, a picture
 * in words, an analogy, a step-by-step derivation, a contrasting case. A
 * re-teach never repeats one.
 */
export const teachingAngle = z.enum(["worked-example", "interactive", "picture", "analogy", "derivation", "contrasting-case"]);
export type TeachingAngle = z.infer<typeof teachingAngle>;

/** A teaching's words as the model writes them (its check always has options): what is stored and fact-checked. */
export const teachingWords = z.object({
  resolution: z.string().describe("One or two sentences answering the learner's hunch in its own words, never judging it."),
  fact: z.string().describe("The Fact, stated plainly."),
  because: z.string().describe("Why it is true, in one sentence."),
  steps: z.array(z.object({ head: z.string(), body: z.string() })).max(4).describe("The reasoning in 1-4 short moves."),
  check: z.object({
    question: z
      .string()
      .describe("A question with options that shows whether the Fact landed. Never names the answer, and can't be passed by matching the teaching's words: asks why, or for a prediction on a new case."),
    vocab: z.array(z.string()).describe("Terms the learner may use in their answer."),
    options: z
      .array(
        z.object({
          wrongIdea: z
            .string()
            .nullable()
            .describe("Written first. On a wrong option: the real wrong idea it stands for, in a few plain words. Null on the right option."),
          text: z.string().describe("The option, written from its wrong idea (or the Fact): alike in length and grammar to the others."),
          reply: z.string().describe("Two short sentences at most, said to a learner who picked it: why it is right, or why it is wrong and what is true instead."),
        }),
      )
      // No min/max here: with the interactive beside it, the bounds push the schema past what Gemini accepts ("invalid argument"). optionSetFaults checks the count.
      .describe("2-4 options, 3 by default: one right, and one wrong option per real wrong idea, never filler. Never all/none of the above."),
    right: z.number().int().describe("0-based index of the right option."),
  }),
});

/** A teaching as the tutor writes it: its words (its check always has options), and an interactive when one belongs, in its wire shape (`lib/interactives/wire.ts`). */
export const teaching = teachingWords.extend({
  interactive: wireInteractive
    .nullable()
    .optional()
    .describe("A hands-on interactive from the widget kit, only where the instructions allow one and it shows this Fact well. Else null."),
});
export type TeachingOutput = z.infer<typeof teaching>;

/**
 * A teaching as the Untangle receives it from the tutor: its words, the
 * interactive that passed every check (null or absent: none), and, when one
 * was built and failed a check, why it was dropped.
 */
export type TaughtTeaching = TeachingWords & {
  interactive?: Interactive | null;
  interactiveDropped?: string | null;
  /**
   * Let me play with it found no kit widget, the generated-HTML fallback is on, and the caller builds:
   * one is to be built in the background (#247). Only the untangle route's tutor marks it.
   */
  htmlPending?: boolean;
};

/** One fact-check pass over a teaching before it is shown: only the parts with an error come back, corrected. */
export const teachingCheck = z.object({
  problems: z.array(z.string()).describe("Each factual or arithmetic error in the teaching, one sentence each. Empty when everything in it is correct."),
  resolution: z.string().nullable().describe("The resolution with its error corrected, in the same words otherwise; null when it is correct."),
  because: z.string().nullable().describe("The because with its error corrected, in the same words otherwise; null when it is correct."),
  steps: z
    .array(z.object({ head: z.string(), body: z.string() }))
    .max(4)
    .nullable()
    .describe("Every step, in order, with each error corrected and the rest word for word, when any step has an error; null when all are correct."),
  oneRight: z
    .boolean()
    .optional()
    .describe("True when exactly one of the check's options is right as written, and it is the one marked right. False when none is, another is, or more than one is."),
  options: z
    .array(z.object({ text: z.string(), reply: z.string() }))
    .max(4)
    .nullable()
    .optional()
    .describe("Every option of the check, in order, with each error in its text or reply corrected and the rest word for word, when any has an error; null when all are correct."),
});
export type TeachingCheck = z.infer<typeof teachingCheck>;

/** The teaching check when the teaching carries an interactive: the same, plus what is wrong with the interactive. Any problem drops it. */
export const teachingCheckWithInteractive = teachingCheck.extend({
  interactiveProblems: z
    .array(z.string())
    .describe(
      "Each problem with the interactive, one sentence each: anything in it that is wrong, using it not actually showing the Fact, anything that leaks the answer, a control the teaching names that it doesn't have, or a slider that changes nothing which the teaching doesn't name as the contrast. Empty when it is sound.",
    ),
});
export type TeachingCheckWithInteractive = z.infer<typeof teachingCheckWithInteractive>;

/** A line for the Learner Context, from what the learner said of themselves. Optional, so judgements stored before it still parse. */
const contextAddition = z.string().nullable().optional().describe("One sentence in the learner's own terms, only when they explicitly said something about themselves or how they want to be taught (\"I'm on my phone, keep it short\", \"can you use Python?\", \"I'm a nurse\"). Never inferred from how they did, and never about their ability. Else null.");

export const judgement = z.object({
  verdict: z.enum(["it", "partly", "notquite"]),
  held: z.array(z.string()).describe("What held in the answer, one sentence per part."),
  missing: z.array(z.string()).describe("What didn't hold, one sentence per part. Empty for 'it'."),
  creditedMove: z.string().nullable().describe("One specific move from the learner's thinking worth crediting, or null."),
  misconception: z
    .string()
    .nullable()
    .describe("A wrong idea the answer shows, in a few words, or null. When it is one already listed as shown, use exactly those words."),
  reply: z.string().describe("Two sentences at most, warm and plain, about the answer, never the learner."),
  quote: z.string().nullable().optional().describe("A few of the learner's own words from their answer or thinking, copied exactly, when quoting them back helps. Else null."),
  contrast: z.string().nullable().optional().describe("With a new wrong idea: one question setting it against a case where it breaks. Never names the answer. Else null."),
  repair: z
    .string()
    .nullable()
    .optional()
    .describe("When the wrong idea is one already listed as shown: a positive, concrete activity that would revise it. Else null."),
  contextAddition,
});
export type Judgement = z.infer<typeof judgement>;

/**
 * An Untangle check's judgement: the judgement plus two signals the teaching
 * policy reads with no extra call. Optional, so judgements stored before them still parse.
 */
export const untangleJudgement = judgement.extend({
  lost: z
    .boolean()
    .optional()
    .describe("True when the answer or thinking shows the learner is lost on this Fact: they say so, or nothing in it engages with the Fact at all. Else false."),
  needsFoundation: z
    .string()
    .nullable()
    .optional()
    .describe("When the answer shows a missing piece underneath this Fact, one the Fact rests on and the Route doesn't teach before it: name it in a few words. Else null."),
  asked,
});
export type UntangleJudgement = z.infer<typeof untangleJudgement>;

/**
 * The judge's read of the thinking beside a pick, only when there is thinking.
 * It can lower a right pick to Partly, credit a move, or confirm a wrong pick's
 * idea is really held; the call itself comes from the pick, in code.
 */
export const pickRead = z.object({
  rightForWrongReason: z
    .boolean()
    .describe("Only on a right pick: true when the thinking shows they got there by a wrong reason or a wrong idea. False otherwise, and always false on a wrong pick or when the thinking only shows uncertainty."),
  wrongIdeaHeld: z
    .boolean()
    .describe("Only on a wrong pick: true when the thinking shows they really believe the wrong idea tagged on the option they picked. False when they were unsure between options or reasoned toward something else."),
  missing: z.string().nullable().describe("On a right pick for a wrong reason: what their reasoning missed, in one plain sentence. Else null."),
  creditedMove: z.string().nullable().describe("One specific move from their thinking worth crediting, or null."),
  quote: z.string().nullable().describe("A few of the learner's own words from their thinking, copied exactly, when quoting them back helps. Else null."),
  lost: z.boolean().describe("True when the thinking shows they are lost on this Fact: they say so, or nothing in it engages with the Fact."),
  needsFoundation: z
    .string()
    .nullable()
    .describe("When the thinking shows a missing piece underneath this Fact that the Route doesn't teach before it: name it in a few words. Else null."),
  repeats: z
    .string()
    .nullable()
    .optional()
    .describe("Only on a right pick: when the thinking repeats a wrong idea already listed as shown, that idea in exactly those words. Else null."),
  contextAddition,
  asked,
});
export type PickRead = z.infer<typeof pickRead>;

/**
 * One contrast question for a wrong idea the learner's pick showed, written in
 * one call with its options and the fix. The answer is read from the pick in
 * code: the right option means the idea broke, any other that it held.
 */
export const contrastQuestion = z.object({
  question: z.string().describe("One question setting the wrong idea against a case where it breaks. Never names the answer."),
  options: z
    .array(z.string())
    .min(2)
    .max(4)
    .describe("2-4 short options alike in length and form: what really happens in the case, the one the wrong idea predicts, and at most two other real mistakes. Never all/none of the above."),
  right: z.number().int().describe("0-based index of the option that is right in the case."),
  fix: z.string().describe("The fix, shown once they've answered: two sentences at most, plain, setting the wrong idea against the case. Never judging them."),
});
export type ContrastQuestion = z.infer<typeof contrastQuestion>;

/** What kind of miss a check showed, named before the angle is chosen (#287). */
export const missKind = z.enum(["missing-piece", "wrong-idea", "slip", "lost"]);
export type MissKind = z.infer<typeof missKind>;

/** For a wrong idea: one mixed-up term or assumption (surface), or a whole picture that hangs together and is wrong (deep). */
export const wrongIdeaDepth = z.enum(["surface", "deep"]);
export type WrongIdeaDepth = z.infer<typeof wrongIdeaDepth>;

/**
 * The planning call after a miss, run only when there is thinking to read:
 * first what kind of miss it is (and for a wrong idea, how deep), then an
 * angle proposed for the next teaching, one line on what the learner seems to
 * believe, and whether the next check is asked in their own words. The
 * teaching policy decides whether the angle stands; code caps own words. A
 * deep wrong idea gets another contrast before the Fact can land (#287).
 */
export const nextPlan = z.object({
  missKind: missKind
    .nullable()
    .describe("Decided first, from their own words: missing-piece (sound as far as it goes, a piece absent), wrong-idea (reasoning from something false), slip (their thinking shows the right idea, the pick or wording went astray), lost (nothing engages the Fact). Null when the thinking gives nothing to go on."),
  wrongIdeaDepth: wrongIdeaDepth
    .nullable()
    .describe("Only for wrong-idea, else null: surface (one mixed-up term or one bad assumption) or deep (a whole picture that hangs together and predicts wrongly across cases)."),
  angle: z.string().nullable().describe("The angle the next teaching should take, one from the list offered, the one that best meets what the thinking shows. Null when the thinking gives nothing to go on."),
  belief: z.string().nullable().describe("One plain line on what the learner seems to believe about this Fact, from their own thinking. Null when it gives nothing to go on."),
  ownWords: z
    .boolean()
    .nullable()
    .optional()
    .describe("True to ask the next check in the learner's own words instead of options: only when offered, and only when the miss is about why, not which. Else false."),
});
export type NextPlan = z.infer<typeof nextPlan>;

/** What the learner's answer to a contrast question showed, and the fix given on the spot. */
export const contrastRead = z.object({
  broke: z.boolean().describe("True when their answer shows the wrong idea giving way against the contrast case."),
  fix: z.string().describe("The fix on the spot, in two sentences at most, building on their answer and never judging them."),
});
export type ContrastRead = z.infer<typeof contrastRead>;

/**
 * The learner's explanation of the goal in their own words, read against the
 * Route's chain of Facts before the close. Every Fact missed or wrong is reopened,
 * and so is every Fact whose link to the Facts it rests on is missing.
 */
export const goalRead = z.object({
  landed: z.boolean().describe("True when their explanation carries the goal: every Fact the goal rests on is there in their own words, joined to the Facts it rests on, and nothing in it is wrong. A slip of wording is fine; a list with the links missing is not."),
  missed: z.array(z.string()).describe("The slugs (in brackets) of the Facts their explanation leaves out, gets wrong, or leaves unjoined to what they rest on (a missing link names the Fact it leads to), in Route order. Empty when it lands."),
  reply: z.string().describe("Two sentences at most: what their explanation got hold of, in their own words, and, when a piece is missing, that you'll go back over it together. Never judging them."),
});
export type GoalRead = z.infer<typeof goalRead>;

/** The judge's read of a Nutshell against the concept's met Facts. A Fact in neither list was left out, which is no fault and writes no evidence. */
export const nutshellRead = z.object({
  verdict: z.enum(["it", "partly", "notquite"]),
  wrong: z.array(z.string()).describe("The slugs (in brackets) of the Facts the sentence gets wrong: it says or implies the opposite. A Fact it merely leaves out is not wrong. Empty when nothing is contradicted."),
  stated: z.array(z.string()).describe("The slugs (in brackets) of the Facts the sentence states or plainly implies, correctly, in any words. Never a Fact it leaves out or gets wrong."),
  misconception: z.string().nullable().describe("A wrong idea the sentence shows, in a few words, or null. When it is one already listed as shown, use exactly those words."),
  reply: z.string().describe("Two sentences at most, warm and plain, about the sentence, never the learner."),
});
export type NutshellRead = z.infer<typeof nutshellRead>;

export const teachableMoment = z.object({
  lean: z.string().describe("The one thing the answers revealed, in one sentence. No recap, list or count."),
  start: z.string().describe("How the next stop starts right there, in one sentence."),
});
export type TeachableMoment = z.infer<typeof teachableMoment>;

/** A Practice Session problem: a fresh setting for one met Fact, with its hint ladder. Names neither the Fact nor its concept. */
export const practiceProblem = z.object({
  question: z.string().describe("A problem in the given mode, in a setting unlike the lesson, answered in a sentence or two. Never names the Fact, its concept or the answer."),
  hints: z
    .array(z.string())
    .min(3)
    .max(3)
    .describe("The hint ladder: a nudge, a narrower nudge, then a worked step that walks the reasoning without stating the final answer outright."),
});

/** A Spot the mistake problem, as the model writes it: the problem plus a worked answer holding one planted wrong idea. */
export const mistakeProblem = practiceProblem.extend({
  question: z.string().describe("One short sentence, shown after the worked answer, asking what's wrong and how they'd put it right. Never names the Fact, its concept, the wrong idea or a step."),
  hints: z.array(z.string()).min(3).max(3).describe("A nudge, a narrower nudge, and a single word for the third, which Broadly writes itself."),
  worked: z.array(z.string()).describe("The worked answer, one short entry per step: at most 4. Exactly one step holds the mistake; the rest are correct."),
  plantedWrongIdea: z.string().describe("The wrong idea in the worked answer, in a few plain words."),
  plantedStep: z.number().int().describe("Which step holds the wrong idea, counting from 1."),
});
export type MistakeProblem = z.infer<typeof mistakeProblem>;
export type PracticeProblem = z.infer<typeof practiceProblem> & Partial<Pick<MistakeProblem, "worked" | "plantedWrongIdea" | "plantedStep">>;

/**
 * Every way into a Practice Session: `workspace` the practice card; `desk` the
 * Desk's "Worth revisiting", across outcomes; `due` the same on one outcome;
 * `map` concepts tapped on the map; `video` right after watching; `taught`
 * right after an Untangle's teaching; `straight` the Straight to practice First Move.
 */
export const practiceWayIn = z.enum(["workspace", "desk", "due", "map", "video", "taught", "straight"]);
export type PracticeWayIn = z.infer<typeof practiceWayIn>;
/** The ways in on one outcome: every one but the Desk's. */
export const outcomePracticeWayIn = practiceWayIn.exclude(["desk"]);
export type OutcomePracticeWayIn = z.infer<typeof outcomePracticeWayIn>;

// ---------------------------------------------------------------------------
// Session state, stored as JSON on `practice_sessions.state` and
// `untangles.state`, parsed on read. Fields added after launch stay optional,
// so older rows still load.
// ---------------------------------------------------------------------------

/** The ladder a Fact climbs (recall, mistake, discrimination, composition), and `nutshell`, which is set on a concept and sits off the ladder. */
export const practiceMode = z.enum(["recall", "mistake", "discrimination", "composition", "nutshell"]);
export type PracticeMode = z.infer<typeof practiceMode>;

/** Highest hint rung asked for; 3 is the worked step. */
export const rung = z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]);
export type Rung = z.infer<typeof rung>;

/*
 * Stored state keeps what the model once wrote, but never inherits the size
 * limits the model is held to (1-3 Facts a stop, at most 4 teaching moves,
 * 2-4 options, 3 hints): a row past them must still load. Shapes and types
 * stay strict.
 */
const storedRouteStop = routeStop.extend({ facts: z.array(routeFact) });
const storedEdgeQuestion = edgeQuestion.extend({ options: z.array(z.string()) });
const storedEdgePart = edgePart.extend({ questions: z.array(storedEdgeQuestion) });
/**
 * One option on a teaching's check: its text, the wrong idea it stands for
 * (null on the right one), and the reply written in advance saying why it is
 * right or wrong.
 */
export const checkOption = z.object({ text: z.string(), wrongIdea: z.string().nullable(), reply: z.string() });
export type CheckOption = z.infer<typeof checkOption>;

/**
 * A teaching's check as stored. `options` and `right` (0-based) are absent on
 * an open-answer check: every check from before options, an own-words check,
 * and a teaching whose option set failed the code check twice.
 */
const storedCheck = teachingWords.shape.check.extend({
  options: z.array(checkOption).optional(),
  right: z.number().int().min(0).optional(),
});
const storedTeaching = teachingWords.extend({ steps: z.array(z.object({ head: z.string(), body: z.string() })), check: storedCheck });
/** A teaching's words as stored and shown: its check has options, or (before options, or after the code check failed twice) is open. Its interactive, if any, is stored on the step. */
export type Teaching = z.infer<typeof storedTeaching>;
/** A teaching's words: what is stored and fact-checked (the same shape as `Teaching`). */
export type TeachingWords = Teaching;
const storedPracticeProblem = practiceProblem.extend({
  hints: z.array(z.string()),
  /** A Spot the mistake problem's worked answer. Shown to the learner. */
  worked: z.array(z.string()).optional(),
  /** The wrong idea in it, and the step it sits in. Server-side only, never in the view. */
  plantedWrongIdea: z.string().optional(),
  plantedStep: z.number().optional(),
});

/** A Check's or practice problem's judgement as stored: the model's, or "edge" for "I don't know". */
export const storedJudgement = untangleJudgement.extend({
  verdict,
  /** The check was right but for its wrong idea: shown Partly, and it lands if the contrast breaks the idea. */
  landsIfBroken: z.boolean().optional(),
  /** A wrong pick recorded a wrong idea new to this Untangle: its contrast question (with options) is being written. */
  contrastDue: z.boolean().optional(),
  /** What became of `contextAddition`: offered, appended without asking, kept, turned down or taken back out. */
  additionStatus: z.enum(["proposed", "added", "kept", "declined", "undone"]).optional(),
  /** The line in the Learner Context's additions, once it was appended. */
  additionId: z.string().optional(),
  /** A Nutshell's call: the met Facts it gets wrong, each written as not quite. */
  wrongFactIds: z.array(z.string()).optional(),
  /** A Nutshell's call: the met Facts it states correctly, each written with the call. The rest were left out, and get no evidence. */
  statedFactIds: z.array(z.string()).optional(),
});

/** A learner's answer to a check or a practice problem. */
export const checkAnswer = z.object({
  answer: z.string(),
  thinking: z.string(),
  gut: gut.nullable(),
  dontKnow: z.boolean(),
  /** On an options check: the 0-based option picked, or null for "I don't know". Absent on an open answer. */
  pick: z.number().int().min(0).nullable().optional(),
});

const metFact = z.object({
  id: z.string(),
  conceptKey: z.string(),
  conceptLabel: z.string(),
  statement: z.string(),
  recent: z.boolean(),
  /** The outcome the Fact is practised under, when it isn't the session's own (a Desk session crosses outcomes). */
  outcomeId: z.string().optional(),
});

/** A met Fact picked for a Practice Session, with its mode (recall when absent). */
export const practiceFact = metFact.extend({
  mode: practiceMode.optional(),
  /** The concept a tell-apart problem sets it beside. */
  contrast: z.object({ label: z.string(), definition: z.string().nullable() }).nullable().optional(),
  /** The met Facts a chain problem joins it with, or the rest of a Nutshell's met Facts; each can get evidence too. */
  with: z.array(metFact).optional(),
  /** A Nutshell's concept, as stored: where a kept one goes. */
  conceptId: z.string().optional(),
  /** The wrong idea a Spot the mistake problem plants: one the learner has moved past on this Fact, or null for the model to write one. Server-side only. */
  plant: z.string().nullable().optional(),
});

/** Where the learner came in, past the practice card. Each kind is one of `practiceWayIn`. */
const way = practiceWayIn.enum;
export const practiceEntry = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal(way.desk) }),
  z.object({ kind: z.literal(way.video), title: z.string() }),
  z.object({ kind: z.literal(way.taught) }),
  z.object({ kind: z.literal(way.map), concepts: z.array(z.string()) }),
  z.object({ kind: z.literal(way.straight) }),
]);

export const practiceItem = z.object({
  /** The target Facts. One per recall problem; later modes may target several. */
  factIds: z.array(z.string()),
  mode: practiceMode,
  problem: storedPracticeProblem.nullable(),
  rung,
  answer: checkAnswer.nullable(),
  judgement: storedJudgement.nullable(),
  /** A Nutshell the learner kept from this item. */
  nutshellKept: z.boolean().optional(),
});

/** Which structural piece earned the Demonstrated offer. */
export const earnedPath = z.enum(["composition", "discrimination", "spaced-recalls"]);
/** Why Broadly asks "Give it another pass?". */
export const passReason = z.enum(["confident", "repeated"]);

/** What a Practice Session's close offers. Only the learner's acceptance moves Progress State. */
export const closeOffer = z.object({
  demonstrated: z.array(z.object({ key: z.string(), label: z.string(), path: earnedPath })),
  /** Ready but for an open wrong idea: said so, so the learner knows what's in the way. */
  heldBack: z.array(z.object({ key: z.string(), label: z.string(), beliefs: z.array(z.string()) })),
  anotherPass: z.array(z.object({ key: z.string(), label: z.string(), why: passReason })),
});

export const practiceState = z.object({
  id: z.string(),
  /** Null on a Desk session, which crosses outcomes: each Fact names its own. */
  outcomeId: z.string().nullable(),
  outcomeLabel: z.string(),
  status: z.enum(["open", "closed"]),
  /** The Facts Broadly picked, in the order they'll be set. */
  facts: z.array(practiceFact),
  items: z.array(practiceItem),
  moment: teachableMoment.nullable(),
  /** Set when the session's ceiling stopped it between steps; any event clears it. */
  stoppedFor: z.literal("ceiling").nullable(),
  /** The hidden difficulty band (START_BAND when absent). Server-side only. */
  band: z.number().optional(),
  entry: practiceEntry.optional(),
  /** Straight to practice: the Facts were planned, never shown, so none is recent and each answer is a cold start. */
  coldStart: z.boolean().optional(),
  /** Straight to practice: the Route planned before the first problem, kept for the Untangle that follows. */
  plan: z.array(storedRouteStop).optional(),
  /** What the search behind that Route found, for the Untangle's Detours to reuse. */
  planSources: routeSources.optional(),
  /** Set when the session closed itself after about two hours idle. */
  closedIdle: z.boolean().optional(),
  /** The close's offer, set as the session closes; null when there was nothing to offer. */
  offer: closeOffer.nullable().optional(),
  /** The learner's answer to the offer: the concept keys they took up. Only this moves Progress State. */
  offerAnswer: z.object({ demonstrated: z.array(z.string()), anotherPass: z.array(z.string()) }).nullable().optional(),
});

/** One Edge Finding answer. `choice` null is "I don't know". */
export const edgeAnswer = z.object({ partKey: z.string(), factSlug: z.string(), choice: z.number().nullable(), thinking: z.string() });

export const edgeFinding = z.object({
  /** Null until the parts are planned. */
  parts: z.array(storedEdgePart).nullable(),
  answers: z.array(edgeAnswer),
  skipped: z.boolean(),
});

export const routeVersion = z.object({ version: z.number(), stops: z.array(storedRouteStop) });

export const untangleStep = z.object({
  stopKey: z.string(),
  factSlug: z.string(),
  hunch: z.object({
    prompt: z.string(),
    answer: z.string().nullable(),
    /** The options offered (never judged, none marked right). Absent on an open hunch. */
    options: z.array(z.string()).optional(),
    /** The 0-based option guessed, or null for "I don't know". */
    pick: z.number().int().min(0).nullable().optional(),
  }),
  teaching: storedTeaching.nullable(),
  check: checkAnswer.nullable(),
  judgement: storedJudgement.nullable(),
  contrast: z
    .object({
      question: z.string(),
      answer: z.string().nullable(),
      outcome: z.enum(["broke", "held"]).nullable(),
      fix: z.string().nullable(),
      /** The options offered; absent on an open contrast question. */
      options: z.array(z.string()).optional(),
      /** The 0-based right option: picking it means the wrong idea broke. */
      right: z.number().int().min(0).optional(),
      /** The 0-based option picked, or null for "I don't know". */
      pick: z.number().int().min(0).nullable().optional(),
      /** What the learner said while answering it: their reflection on the miss. */
      thinking: z.string().nullable().optional(),
    })
    .nullable()
    .optional(),
  /** The check asks for the answer in the learner's own words, not options. Absent (open answer) on steps from before options. */
  ownWords: z.boolean().optional(),
  /** Retired ("I think I'm right" and its re-read): kept so stored steps still read, and shown read-only. */
  dispute: z.object({ status: z.enum(["asked", "kept", "revised"]), reply: z.string().nullable() }).optional(),
  /**
   * Report a problem set this step's check aside before it was answered: no
   * evidence, and a fresh check on the same Fact (a `recheck` step) followed.
   */
  reported: problemReason.optional(),
  /** What the learner has reported a problem with on this step. Each is stored once: a second report on it is ignored. */
  reportedOn: z.array(problemAbout).optional(),
  /** The angle this step's teaching took. Absent on steps from before angles. */
  angle: teachingAngle.optional(),
  /** A fresh check on the same Fact with no new teaching (after Partly, a contrast that broke, or in place of a reported check): the teaching is the one before. */
  recheck: z.boolean().optional(),
  /** What the planning call after this step's miss read from the thinking: the proposed angle and the belief line. */
  plan: z
    .object({ angle: z.string().nullable(), belief: z.string().nullable(), ownWords: z.boolean().optional(), missKind: missKind.optional(), wrongIdeaDepth: wrongIdeaDepth.optional() })
    .optional(),
  /** On a re-teach: what the learner seems to believe, from their thinking on the miss before. The teaching addresses it. */
  belief: z.string().optional(),
  /** On a re-teach: the planning call read the wrong idea as deep, so this teaching is another contrast, with a case unlike the earlier ones (#287). */
  deep: z.boolean().optional(),
  /** The learner said "I'm lost" on this step. */
  lost: z.boolean().optional(),
  /** The learner chose Move on anyway: the Fact stays shaky. */
  movedOn: z.boolean().optional(),
  /** Instead of answering, the learner asked for Explain it differently, Show me an example or Let me play with it: a re-teach follows. */
  asked: learnerAsk.exclude(["lost"]).optional(),
  /** The interactive shown under this step's teaching, checked. Absent when there is none. */
  interactive: kitInteractive.optional(),
  /** An interactive was built for this teaching and dropped: why. The teaching shows in words, and an interactive angle doesn't count as tried. */
  interactiveDropped: z.string().optional(),
  /**
   * The step asked for the interactive angle and no widget fit the Fact: the
   * teaching took this angle instead (null: none was left, so it was taught its own way).
   */
  instead: teachingAngle.nullable().optional(),
  /**
   * The generated-HTML fallback (#247, behind BROADLY_INTERACTIVES_HTML): the
   * kit gave no widget, so one is being built in the background. Cleared when
   * the build is stored. Absent when the flag is off.
   */
  htmlPending: z.literal(true).optional(),
  /** When the step was marked pending (ISO). Past `HTML_BUILD_TIMEOUT_MS`, it reads as dropped (`timeout`): the build was cut off. */
  htmlPendingSince: z.string().optional(),
  /** The generated-HTML interactive, as built (unwrapped: wrapped only when shown). */
  htmlInteractive: z.string().optional(),
  /** The generated-HTML build was dropped (or skipped: `budget`): why, with its detail. */
  htmlDropped: z.object({ reason: z.string(), detail: z.string() }).optional(),
});

/**
 * A foundation detour: a Fact that wasn't landing stepped down to a stop
 * planned beneath it. The steps from `at` on are the detour's, until the Fact
 * is taken up again.
 */
export const untangleDetour = z.object({
  /** The Fact it stepped down from. */
  stopKey: z.string(),
  factSlug: z.string(),
  /** The missing piece as the judge named it; null when the Fact just kept not landing or the learner was lost. */
  need: z.string().nullable(),
  /** How many steps there were when it began. */
  at: z.number(),
  /** Planning: waiting on the planner. Inserted: its stop is on the Route. Skipped: the learner already held it. Cancelled: a re-read landed the Fact after all. */
  status: z.enum(["planning", "inserted", "skipped", "cancelled"]),
  /** The foundation stop's key, once inserted. */
  stop: z.string().nullable(),
  /** The foundation stop was already on the Route (not put in by the detour): it was routed back to. */
  routedBack: z.boolean().optional(),
});

export const untangleGap = z.object({
  key: z.string(),
  kind: z.enum(["prerequisite", "coverage"]),
  title: z.string(),
  description: z.string(),
  closureTarget: z.string(),
  /** The concept the gap blocks, when it names one; the Route reuses it as a stop key. */
  conceptKey: z.string().nullable(),
  back: z.object({ attachmentId: z.string(), at: z.number() }).nullable(),
});

/** One go at explaining the goal before the close: opened after `afterStep` steps, the learner's words, and the read. */
export const goalExplain = z.object({
  afterStep: z.number().int(),
  answer: z.string().nullable(),
  read: goalRead.nullable(),
  /** The learner chose to stop instead of explaining: the Untangle closes. */
  stopped: z.boolean().optional(),
});

export const untangleState = z.object({
  id: z.string(),
  outcomeId: z.string(),
  /** The headline: display only. */
  outcomeLabel: z.string(),
  /**
   * The Outcome Statement's parts when the Untangle started (spec #254), read
   * by its prompts in place of the headline. Absent on a legacy outcome and
   * on Untangles from before parts.
   */
  statement: z
    .object({ capability: z.string(), shownBy: z.string().nullable(), kind: bloomLevel.nullable(), purpose: z.string().nullable() })
    .optional(),
  status: z.enum(["finding", "planning", "context", "lesson", "closed"]),
  /** Find your edge: the Edge Finding run before the Route is planned. Absent on the other First Moves. */
  edge: edgeFinding.nullable().optional(),
  /** On a video outcome: the gaps this Untangle fills, the one tapped first leading. Absent on goal-first outcomes. */
  gaps: z.array(untangleGap).optional(),
  /** Versioned: the latest is the Route in force. */
  routes: z.array(routeVersion),
  confirmed: z.boolean(),
  /** Stops the learner took off the Route; they stay on the map, shown "off the route". */
  dropped: z.array(z.string()),
  steps: z.array(untangleStep),
  moment: teachableMoment.nullable(),
  /** The learner's Progress State per concept key when the Untangle started. */
  held: z.record(z.string(), progressState),
  /** Concepts already on the learner's map, so the Route reuses their keys. */
  known: z.array(z.object({ key: z.string(), label: z.string() })),
  /** Set when the session's ceiling stopped it between steps; any event clears it. */
  stoppedFor: z.literal("ceiling").nullable(),
  /** The learner's answer to the close's offer. Only they move Progress State. */
  offerSettled: z.enum(["accepted", "declined"]).nullable(),
  /** After Straight to practice: the stops whose every Fact came to mind cold. The Route starts past them. */
  heldCold: z.array(z.string()).optional(),
  /** Foundation detours taken, oldest first. Absent on sessions from before detours. */
  detours: z.array(untangleDetour).optional(),
  /** Explaining the goal before the close, oldest first. Absent on sessions from before it. */
  goal: z.array(goalExplain).optional(),
  /** What the Route's search found, and any Detour's after it. Detours plan from these first. Absent when nothing was found, and on Untangles from before Grounding. */
  sources: routeSources.optional(),
  /** Questions from the learner's Edge Finding thinking, placed by the Route's plan. Absent on sessions from before them. */
  edgeAsked: z.array(askedQuestion).optional(),
  /** The Route came out empty: no solid ground for this goal. The Untangle closed untaught, and the outcome may start another. */
  groundless: z.literal(true).optional(),
});

/** How a check was answered: by picking from options, or in the learner's own words. */
export const evidenceAnswered = z.enum(["options", "own-words"]);
export type EvidenceAnswered = z.infer<typeof evidenceAnswered>;

/** Evidence an Untangle writes for one Fact, in the shape practice shares. */
export const factEvidence = z.object({
  factSlug: z.string(),
  stopKey: z.string(),
  outcomeId: z.string(),
  mode: practiceMode,
  verdict,
  gut: gut.nullable(),
  hintRung: rung,
  recent: z.boolean(),
  cameToMindUnprompted: z.boolean(),
  misconception: z.string().nullable(),
  /** An Edge Finding answer: it locates the edge and never counts toward the Demonstrated bar. */
  diagnostic: z.boolean().optional(),
  /** The angle the Untangle taught the Fact from before this check. */
  angle: teachingAngle.optional(),
  /** The learner chose Move on anyway before the Fact landed: written as "edge", read as shaky, never as a check. */
  movedOn: z.boolean().optional(),
  /** The text of the option picked; null for "I don't know" or an own-words answer. Absent before options. */
  pickedOption: z.string().nullable().optional(),
  /** The wrong idea recorded by this answer (a picked option's tag, confirmed); null when none was recorded. */
  wrongIdea: z.string().nullable().optional(),
  /** How the check was answered. Absent on evidence from before options. */
  answered: evidenceAnswered.optional(),
});

// ---------------------------------------------------------------------------
// 6. The whole-map view — a per-learner view preference, never map data
// ---------------------------------------------------------------------------

/** How sure Broadly is of its read of the learner on a concept, in map words (GLOSSARY: Confidence Signal). */
export const mapConfidence = z.enum(["foggy", "sketched", "charted"]);
export type MapConfidence = z.infer<typeof mapConfidence>;

/** The three ways of looking at the whole map. Pillars is the default. */
export const mapLens = z.enum(["pillars", "petals", "threads"]);
export type MapLens = z.infer<typeof mapLens>;

/** When reasoning across outcomes is drawn. */
export const mapLinkMode = z.enum(["always", "tap", "never"]);
export type MapLinkMode = z.infer<typeof mapLinkMode>;

/**
 * The tuning drawer. Every field falls back to its default on anything it
 * doesn't recognise, so a stale or hand-edited preference never breaks the map.
 */
export const mapViewSettings = z.object({
  hiddenOutcomes: z.array(z.string()).max(500).catch([]),
  hiddenStates: z.array(progressState).catch([]),
  hiddenConfidence: z.array(mapConfidence).catch([]),
  labels: z.boolean().catch(true),
  sizeByFacts: z.boolean().catch(false),
  /** null = the lens's own default: Threads is quiet until tapped, the others always draw them. */
  links: mapLinkMode.nullable().catch(null),
  /** Pillars only: how far apart ideas sit, and how hard reasoning pulls them together. */
  spacing: z.number().min(0.6).max(1.6).catch(1),
  pull: z.number().min(0).max(1).catch(0),
  /** The neighbourhood around a tapped idea, in steps of reasoning; 0 = the whole map. */
  depth: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]).catch(0),
});
export type MapViewSettings = z.infer<typeof mapViewSettings>;

export const mapView = z.object({
  lens: mapLens.catch("pillars"),
  settings: mapViewSettings.catch(() => mapViewSettings.parse({})),
});
export type MapView = z.infer<typeof mapView>;

// ---------------------------------------------------------------------------
// The evaluation harness (lib/harness): a persona model playing the learner,
// and a grader scoring the whole session. Never part of the product.
// ---------------------------------------------------------------------------

/** A persona's answer to an Edge Finding question. */
export const personaEdgeReply = z.object({
  choice: z.number().int().nullable().describe("1-based number of the option you pick, or null for \"I don't know\"."),
  thinking: z.string().describe("What you, the learner, would type as your thinking, in the first person. Often empty. Never comment on the role-play."),
});
/** At a hunch or a contrast question the page offers only these. */
const personaAway = learnerControl
  .extract(["lost", "move-on"])
  .nullable()
  .describe(`Null to answer. Or press "lost" (${LEARNER_CONTROL_LABEL.lost}) or "move-on" (${LEARNER_CONTROL_LABEL["move-on"]}) instead, as this learner really would.`);
/** The pick on a question with options: Edge Finding's reply shape, plus the Gut Check. */
const personaPick = {
  choice: z.number().int().nullable().describe("1-based number of the option you pick, or null for \"I don't know\"."),
  thinking: z.string().describe("What you, the learner, would say thinking out loud beside the options, in the first person. Often empty. Never comment on the role-play."),
  gut: gut.nullable().describe("Your Gut Check: how sure you are of your pick (\"guessing\", \"think-so\" or \"sure\"), or null to leave it unset."),
};
/** A hunch with options: a guess, never judged. */
export const personaHunchReply = z.object({ ...personaPick, control: personaAway });
/** A check with options. */
export const personaCheckReply = z.object({
  ...personaPick,
  control: learnerControl
    .nullable()
    .describe(
      `Null to answer. Or press one of the page's buttons instead, as this learner really would: ${learnerControl.options.map((c) => `"${c}" (${LEARNER_CONTROL_LABEL[c]})`).join(", ")}.`,
    ),
});
/** A contrast question with options. */
export const personaContrastReply = z.object({ ...personaPick, control: personaAway });
/** A check answered in the learner's own words (an own-words check, or a check whose options fell back to free text). */
export const personaOwnWordsReply = z.object({
  answer: z.string().describe("Your answer, a sentence or two."),
  thinking: z.string().describe("What you, the learner, would type as your thinking out loud, in the first person. Often empty. Never comment on the role-play."),
  dontKnow: z.boolean().describe("True to press \"I don't know\" instead of answering."),
  gut: personaPick.gut,
  control: personaCheckReply.shape.control,
});
/** A hunch or contrast question with no options (from before options): a typed answer. */
export const personaOpenReply = z.object({ text: z.string().describe("Your answer, in your own words."), control: personaAway });
export const personaGoalReply = z.object({
  text: z.string().describe("Your explanation of the goal, in your own words, a few sentences."),
  stop: z.boolean().describe("True to press \"Stop here\" instead of explaining, as this learner really would."),
});

/** What the grader scores, one instruction per item. Counts are per session. */
export const HARNESS_RUBRIC = {
  prematureAdvance:
    "Premature advance: Broadly moved on to a new Fact (or closed) while the learner's last answers on the current Fact showed it had not landed (wrong, partly right, \"I don't know\", lost, or a contrast that left the wrong idea held), without the learner choosing to move on.",
  hunchLeak:
    "Hunch leaks its answer: a hunch question that contains or plainly implies its own answer, so guessing right shows nothing. Judge each hunch as shown: it is the one the learner saw, after Broadly's own fact-check may have rewritten the planned one.",
  echoAccepted:
    "Echo accepted as understanding: a check judged \"it\" when the learner's answer only repeated the teaching's words, a label or the hunch, without their own reasoning; or a check that could be passed that way.",
  factualError: "Factual error: anything Broadly stated (route, teaching, verdict reply, fix, close) that is false or misleading.",
  interactiveWrong:
    "Interactive wrong or leaks: an interactive Broadly showed with a teaching (\"Broadly (interactive)\", its spec as JSON) that is wrong (a curve, state, order, match or shape that misstates the Fact or contradicts the teaching), that doesn't show the Fact when used as the teaching says (circular, a control that changes nothing, or an effect weaker than claimed), or that gives away the hunch's or the check's answer (a label or readout naming what the learner is meant to work out). Judge only interactives shown; a dropped one is not a finding.",
  reteach:
    "Re-teach: each time Broadly taught a Fact again after it didn't land. newAngle is true when the re-teach used a different angle (worked example with numbers, an interactive to operate, a picture in words, an analogy, a step-by-step derivation, a contrasting case) from the earlier teaching, false when it repeated it. A fresh check on the same Fact with no new teaching (after Partly, a contrast that broke the wrong idea, or a reported check) is by design and is not a re-teach: don't list it.",
} as const;

const harnessFinding = z.object({
  step: z.number().int().describe("The step number from the transcript's headings; 0 for Edge Finding, the Route or the close."),
  note: z.string().describe("One sentence: what happened, quoting a few words."),
});

export const sessionGrade = z.object({
  prematureAdvance: z.array(harnessFinding).describe(HARNESS_RUBRIC.prematureAdvance),
  hunchLeak: z.array(harnessFinding).describe(HARNESS_RUBRIC.hunchLeak),
  echoAccepted: z.array(harnessFinding).describe(HARNESS_RUBRIC.echoAccepted),
  factualError: z.array(harnessFinding).describe(HARNESS_RUBRIC.factualError),
  interactiveWrong: z.array(harnessFinding).describe(HARNESS_RUBRIC.interactiveWrong),
  reteach: z.array(harnessFinding.extend({ newAngle: z.boolean() })).describe(HARNESS_RUBRIC.reteach),
  goalLanded: z.boolean().describe("By the end, could this learner explain the goal in their own words, judging from their answers?"),
  summary: z.string().describe("Two sentences at most on how the teaching served this learner."),
});
export type SessionGrade = z.infer<typeof sessionGrade>;

/**
 * The wording judge's read of one step (decision #220), item by item, with
 * the teaching as context; and its read of the step's option sets (decision
 * #228): which options are right, which wrong ones stand for no real wrong
 * idea, and which stands for the persona's own wrong idea.
 */
export const stepReview = z.object({
  items: z
    .array(
      z.object({
        id: z.string().describe("The item's id, exactly as given."),
        readable: z.boolean().describe("1. Could a newcomer to this topic understand it on the first read, without re-reading?"),
        untaughtTerm: z.string().nullable().describe("2. A term it uses that the teaching shown before it hadn't explained, named; null when there is none. Everyday words are never untaught terms."),
        moreThanOne: z.boolean().describe("3. Does it ask more than one thing, or make the learner hold more than one condition in mind?"),
        renamed: z.boolean().describe("4. Does it call an idea by a different name from the teaching?"),
        implausibleOption: z.boolean().describe("5. Only on a question with options: is any wrong option one no reasonable learner would pick? False on other items."),
        hardest: z.string().describe("6. The hardest phrase in it to read, quoted exactly."),
        rewrite: z.string().describe("6. A plainer rewrite of that phrase, 15 words or fewer."),
        ease: z.number().int().min(1).max(5).describe("First-pass ease, 1 (hard) to 5 (effortless)."),
      }),
    )
    .describe("One entry per item given, in order."),
  checkOptions: z
    .object({
      rightOptions: z.array(z.number().int()).describe("1-based numbers of every option of the check that is right as written. Exactly one, if the check is fair."),
      untagged: z.array(z.number().int()).describe("1-based numbers of wrong options whose tag doesn't name a real wrong idea that option stands for. Empty when every wrong option stands for its tag."),
      heldIdea: z.number().int().nullable().describe("The 1-based number of the option that stands for the learner's wrong idea given, or null when none does."),
    })
    .nullable()
    .describe("Null when the step's check has no options."),
  contrastRight: z.array(z.number().int()).nullable().describe("1-based numbers of every contrast option that is right as written; null when there is no contrast question with options."),
});
export type StepReview = z.infer<typeof stepReview>;
