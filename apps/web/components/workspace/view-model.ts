import { recheckChallenge } from "@/lib/ai/prompts";
import { gapTargetHash } from "@/lib/learning/finder";
import { repairFinderTarget } from "@/lib/learning/repairs";
import type { getOutcomeWorkspace } from "@/lib/learning/service";
import type { WorkspaceData, WorkspaceFind, WorkspaceRepairFind } from "./types";

type Loaded = Awaited<ReturnType<typeof getOutcomeWorkspace>>;

/** Server rows -> the slim, serialisable workspace the client renders. */
export function toWorkspaceData(ws: Loaded, finds: WorkspaceFind[] = [], repairFinds: WorkspaceRepairFind[] = []): WorkspaceData {
  const { outcome } = ws;
  return {
    outcome: {
      id: outcome.id,
      label: outcome.label,
      origin: outcome.origin,
      calibration: outcome.calibration,
      statement: outcome.statement,
      purpose: outcome.purpose,
      nodes: outcome.mapNodes,
      edges: outcome.mapEdges,
      progress: outcome.progress,
      createdAt: outcome.createdAt.toISOString(),
    },
    attachments: ws.attachments.map((a) => ({
      id: a.id,
      resource: {
        id: a.resource.id,
        title: a.resource.title,
        author: a.resource.author,
        thumbnailUrl: a.resource.thumbnailUrl,
        durationSeconds: a.resource.durationSeconds,
        understood: Boolean(a.resource.understanding),
        oneLiner: a.resource.understanding?.oneLiner ?? null,
        segments: a.resource.understanding?.segments ?? [],
      },
      plan: a.plan,
      planForLabel: a.planForLabel,
      planStatement: a.planStatement,
      coverage: a.coverage,
      lastPositionSeconds: a.lastPositionSeconds,
      focus: a.focus,
    })),
    evidence: ws.evidence.map((e) => ({
      id: e.id,
      attachmentId: e.attachmentId,
      challengeId: e.challengeId,
      assessment: e.assessment,
      acceptedAt: e.acceptedAt ? e.acceptedAt.toISOString() : null,
      createdAt: e.createdAt.toISOString(),
    })),
    alsoIn: outcome.region.alsoIn,
    nutshells: outcome.region.nutshells,
    neighbours: outcome.region.neighbours,
    finds,
    repairs: ws.repairs.map((r) => {
      const node = outcome.mapNodes.find((n) => n.id === r.nodeId) ?? null;
      const target = repairFinderTarget(r, node?.label ?? null);
      return {
        id: r.id,
        nodeId: r.nodeId,
        activity: r.activity,
        recheck: recheckChallenge(r, node),
        finder: { hash: gapTargetHash(target), resourceCriteria: target.resourceCriteria },
      };
    }),
    repairFinds,
  };
}
