/**
 * Pure helpers for Evidence Assessments. Shared by the assess/accept routes
 * (server) and the coach panel (client), so what the learner is shown is
 * exactly what the server will later honour.
 */
import type { DeepPartial } from "ai";
import { progressState, type EvidenceAssessment, type MapProgress, type ProgressState } from "@/lib/learning/schemas";

/** An assessment as it arrives from a stream: every field may still be missing. */
export type PartialAssessment = DeepPartial<EvidenceAssessment>;
export type ProgressUpdate = { nodeId: string; to: ProgressState };

export const STATE_RANK: Record<ProgressState, number> = { "not-yet": 0, "in-view": 1, engaged: 2, demonstrated: 3 };

const present = <T>(value: T | null | undefined): value is T => value != null;

/**
 * Keep an assessment honest against the learner's map:
 * - evidence and proposals about unknown nodes are dropped
 * - a node is only proposed as 'demonstrated' when the evidence was solid or strong
 *   (otherwise it is gently proposed as 'engaged')
 * - one proposal per node, and nothing proposes moving a node back to 'not-yet'
 *
 * Tolerates partial (in-flight) assessments, so the same function can be applied
 * to every chunk of a stream without the UI jumping at the end.
 */
export function normalizeAssessment<T extends PartialAssessment>(input: T, known: ReadonlySet<string>): T {
  const out: PartialAssessment = { ...input };

  const demonstrated = input.demonstrated?.filter(present).filter((d) => d.nodeId == null || known.has(d.nodeId));
  if (demonstrated) out.demonstrated = demonstrated;

  if (input.misconceptions) {
    out.misconceptions = input.misconceptions
      .filter(present)
      .map((m) => (m.nodeId && !known.has(m.nodeId) ? { ...m, nodeId: null } : m));
  }

  if (input.proposedUpdates) {
    const solid = new Set(
      (demonstrated ?? [])
        .filter((d) => d.nodeId && (d.strength === "solid" || d.strength === "strong"))
        .map((d) => d.nodeId as string),
    );
    const seen = new Set<string>();
    const proposals: NonNullable<PartialAssessment["proposedUpdates"]> = [];
    for (const update of input.proposedUpdates.filter(present)) {
      if (!update.nodeId) {
        proposals.push(update); // still arriving
        continue;
      }
      if (!known.has(update.nodeId) || seen.has(update.nodeId) || update.to === "not-yet") continue;
      seen.add(update.nodeId);
      proposals.push(update.to === "demonstrated" && !solid.has(update.nodeId) ? { ...update, to: "engaged" } : update);
    }
    out.proposedUpdates = proposals;
  }

  return out as T;
}

/** The proposals that are complete enough to act on. */
export function completeProposals(assessment: PartialAssessment | undefined): (ProgressUpdate & { reason: string })[] {
  const out: (ProgressUpdate & { reason: string })[] = [];
  for (const u of assessment?.proposedUpdates ?? []) {
    // Validate `to` strictly: a half-streamed value ("demonstr…") must not pass.
    const to = progressState.safeParse(u?.to);
    if (u?.nodeId && to.success && typeof u.reason === "string") out.push({ nodeId: u.nodeId, to: to.data, reason: u.reason });
  }
  return out;
}

/**
 * Of the updates a learner asks to accept, keep only those the assessment
 * actually proposed, and that would move the node forward.
 */
export function applicableUpdates(
  requested: ProgressUpdate[],
  assessment: PartialAssessment | undefined,
  progress: MapProgress,
): ProgressUpdate[] {
  const proposals = completeProposals(assessment);
  const out: ProgressUpdate[] = [];
  const seen = new Set<string>();
  for (const r of requested) {
    if (seen.has(r.nodeId)) continue;
    const match = proposals.find((p) => p.nodeId === r.nodeId && p.to === r.to);
    if (!match) continue;
    const current = progress[r.nodeId]?.state ?? "not-yet";
    if (STATE_RANK[r.to] <= STATE_RANK[current]) continue;
    seen.add(r.nodeId);
    out.push({ nodeId: r.nodeId, to: r.to });
  }
  return out;
}

/** "weights-and-biases" → "Weights and biases" — only for when a node label is unknown. */
export function humanizeId(id: string): string {
  const spaced = id.replace(/[-_]+/g, " ").trim();
  return spaced ? spaced[0]!.toUpperCase() + spaced.slice(1) : id;
}
