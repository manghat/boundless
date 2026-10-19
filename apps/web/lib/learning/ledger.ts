/**
 * Pure Concept Ledger logic. No IO — safe to use on server and client.
 *
 * The ledger is how progress carries across outcomes: one entry per concept
 * id, holding the furthest state the learner accepted and where they reached
 * it. Matching is by id only — the plan prompt asks the model to reuse ledger
 * ids, so code never guesses whether two labels mean the same thing.
 */
import type { LedgerState, MapNode, MapProgress, ProgressState } from "./schemas";

export type LedgerEntry = {
  conceptId: string;
  label: string;
  state: LedgerState;
  evidenceIds: string[];
  /** The outcome this state was reached in. */
  outcomeId: string;
  reachedAt: string;
};

const LEDGER_RANK: Record<LedgerState, number> = { engaged: 1, demonstrated: 2 };

function isLedgerState(state: ProgressState): state is LedgerState {
  return state === "engaged" || state === "demonstrated";
}

/**
 * The ledger entries an outcome's accepted progress produces. Only engaged and
 * demonstrated nodes count, never the goal (it is the outcome itself). Progress
 * carried over from another outcome keeps pointing at where it was shown.
 */
export function ledgerEntriesFor(outcome: { id: string; nodes: MapNode[]; progress: MapProgress }, onlyNodeIds?: string[]): LedgerEntry[] {
  const only = onlyNodeIds ? new Set(onlyNodeIds) : null;
  return outcome.nodes.flatMap((node) => {
    const p = outcome.progress[node.id];
    if (node.role === "goal" || !p || !isLedgerState(p.state) || (only && !only.has(node.id))) return [];
    return [
      {
        conceptId: node.id,
        label: node.label,
        state: p.state,
        evidenceIds: p.evidenceIds,
        outcomeId: p.carriedFrom?.outcomeId ?? outcome.id,
        reachedAt: p.updatedAt,
      },
    ];
  });
}

/**
 * Fold a new entry into what the ledger already holds. A further state wins
 * outright; at the same state the original origin stays and evidence
 * accumulates. Returns null when the ledger would not change.
 */
export function mergeLedgerEntry(prev: LedgerEntry | undefined, next: LedgerEntry): LedgerEntry | null {
  if (!prev) return next;
  if (LEDGER_RANK[next.state] > LEDGER_RANK[prev.state]) return next;
  if (LEDGER_RANK[next.state] < LEDGER_RANK[prev.state]) return null;
  const evidenceIds = [...new Set([...prev.evidenceIds, ...next.evidenceIds])];
  if (evidenceIds.length === prev.evidenceIds.length) return null;
  return { ...prev, evidenceIds };
}

export type LedgerOffer = LedgerEntry & { outcomeLabel: string };

/**
 * A carry-over offer for one node: the concept was demonstrated in another
 * outcome and is not yet demonstrated here. The learner decides; nothing
 * moves on its own.
 */
export function carryOverOffer(input: {
  node: MapNode;
  state: ProgressState;
  outcomeId: string;
  ledger: LedgerOffer[];
}): LedgerOffer | null {
  if (input.node.role === "goal" || input.state === "demonstrated") return null;
  const entry = input.ledger.find((e) => e.conceptId === input.node.id);
  if (!entry || entry.state !== "demonstrated" || entry.outcomeId === input.outcomeId) return null;
  return entry;
}

/**
 * Ledger concepts worth telling the planner about: those not already on this
 * outcome's map, demonstrated first, most recent first, capped so the prompt
 * stays small.
 */
export function ledgerConceptsForPrompt(ledger: LedgerEntry[], existingNodeIds: string[], limit = 40): { id: string; label: string }[] {
  const existing = new Set(existingNodeIds);
  return ledger
    .filter((e) => !existing.has(e.conceptId))
    .sort((a, b) => LEDGER_RANK[b.state] - LEDGER_RANK[a.state] || b.reachedAt.localeCompare(a.reachedAt))
    .slice(0, limit)
    .map((e) => ({ id: e.conceptId, label: e.label }));
}
