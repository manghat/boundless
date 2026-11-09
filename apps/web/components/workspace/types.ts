import type {
  AttachmentFocus,
  Calibration,
  Challenge,
  CoverageRanges,
  EvidenceAssessment,
  MapEdge,
  MapNode,
  MapProgress,
  OutcomeCandidate,
  OutcomePlan,
  CandidateStatus,
  ResourceCandidate,
  ResourceSegment,
} from "@/lib/learning/schemas";
import type { AlsoIn, RegionNutshell, RegionNeighbour } from "@/lib/learning/learner-map-read";
import type { OutcomePurpose, PlanningParts, StatementVersion } from "@/lib/learning/outcome-statement";
import type { PlanView } from "./derive";
import type { RunInfo } from "./plan-runner";

/**
 * The serialisable shape the server hands to the Outcome Workspace.
 * It is deliberately slimmer than the database rows: no full understanding
 * documents, no chat transcripts.
 */

export type WorkspaceResource = {
  id: string;
  title: string;
  author: string | null;
  thumbnailUrl: string | null;
  durationSeconds: number | null;
  /** Whether Broadly has already watched this resource. If not, the workspace reads it before planning. */
  understood: boolean;
  oneLiner: string | null;
  segments: ResourceSegment[];
};

export type WorkspaceAttachment = {
  id: string;
  resource: WorkspaceResource;
  plan: OutcomePlan | null;
  /** The headline the plan was made under; staleness reads it only for plans from before parts, or on legacy outcomes. */
  planForLabel: string | null;
  /** The planning parts of the statement version the plan was made for. */
  planStatement: PlanningParts | null;
  coverage: CoverageRanges;
  lastPositionSeconds: number;
  /** Attached from a Resource Candidate: the gap it is for and the window worth watching. */
  focus: AttachmentFocus | null;
};

export type WorkspaceEvidence = {
  id: string;
  attachmentId: string | null;
  challengeId: string | null;
  assessment: EvidenceAssessment | null;
  acceptedAt: string | null;
  createdAt: string;
};

/** The latest Gap-Closing Finder run for one gap. */
export type WorkspaceFind = {
  /** The attachment whose plan raised the gap; gap ids are only unique within one plan. */
  attachmentId: string;
  gapId: string;
  /** Fingerprint of the gap target it was made for; compare with the gap's current one to spot staleness. */
  gapTargetHash: string;
  searchedFor: string[];
  /** True when the web search was skipped: two Known Videos passed and one closes. `searchedFor` is then empty. */
  searchSkipped: boolean;
  createdAt: string;
  candidates: (ResourceCandidate & {
    status: CandidateStatus;
    /** The label of another of the learner's outcomes that already has this video attached, worked out when the pocket loads. */
    alreadyIn?: string | null;
  })[];
};

/** The latest Gap-Closing Finder run for one repair. */
export type WorkspaceRepairFind = Omit<WorkspaceFind, "attachmentId" | "gapId"> & { repairId: string };

/** An open Repair Activity. The suspected belief stays server-side: the learner sees the way forward, not the misstep. */
export type WorkspaceRepair = {
  id: string;
  nodeId: string | null;
  activity: string;
  /** The two-minute re-check, run through the `repair` challenge source. */
  recheck: Challenge;
  /** What the finder would look for, when nothing attached teaches the idea. */
  finder: { hash: string; resourceCriteria: string };
};

export type WorkspaceData = {
  outcome: {
    id: string;
    label: string;
    origin: OutcomeCandidate | null;
    calibration: Calibration;
    /** The current Outcome Statement version; null on a legacy outcome. */
    statement: StatementVersion | null;
    purpose: OutcomePurpose | null;
    nodes: MapNode[];
    edges: MapEdge[];
    progress: MapProgress;
    createdAt: string;
  };
  attachments: WorkspaceAttachment[];
  evidence: WorkspaceEvidence[];
  /** Concepts this outcome shares with the learner's other outcomes, by node id. */
  alsoIn: Record<string, AlsoIn[]>;
  /** The region's Nutshells, kept or there to bring back, by node id. */
  nutshells: Record<string, RegionNutshell>;
  /** Held ideas from the learner's other outcomes just past this region's edge. */
  neighbours: RegionNeighbour[];
  finds: WorkspaceFind[];
  repairs: WorkspaceRepair[];
  repairFinds: WorkspaceRepairFind[];
};

// ---------------------------------------------------------------------------
// Client-side composites (attachment + what is streaming for it right now)
// ---------------------------------------------------------------------------

export type AttachmentEntry = {
  attachment: WorkspaceAttachment;
  /** Saved plan merged with whatever is streaming — safe to render at any moment. */
  view: PlanView;
  run?: RunInfo;
  /** The plan was made for an earlier statement (or, on a legacy outcome, earlier wording). */
  stale: boolean;
  /** 0..1 of the worthwhile segments the learner has seen. Rendered as a ring and a phrase. */
  seen: number;
};
