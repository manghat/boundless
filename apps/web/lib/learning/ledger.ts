/**
 * Pure logic over what the learner holds (engaged or demonstrated concepts,
 * from Progress State). No IO — safe to use on server and client.
 *
 * The Concept Ledger table retired with the one Learning Map; `LedgerEntry`
 * stays as the shape the cutover reads it in. Held concepts match by id
 * only — the plan prompt asks the model to reuse their ids, so code never
 * guesses whether two labels mean the same thing. The one looser match is
 * the calibration pre-fill, which only suggests.
 */
import type { Calibration, LedgerState, OutcomePlan, ResourceConcept } from "./schemas";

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

export type PromptLedgerConcept = { id: string; label: string; state: LedgerState };

/**
 * Ledger concepts worth telling the planner about, demonstrated first, most
 * recent first, capped so the prompt stays small. Engaged concepts already on
 * this outcome's map are left out (the map lists them); demonstrated ones
 * always stay, because the planner treats them as known.
 */
export function ledgerConceptsForPrompt(ledger: Pick<LedgerEntry, "conceptId" | "label" | "state" | "reachedAt">[], existingNodeIds: string[], limit = 40): PromptLedgerConcept[] {
  const existing = new Set(existingNodeIds);
  return ledger
    .filter((e) => e.state === "demonstrated" || !existing.has(e.conceptId))
    .sort((a, b) => LEDGER_RANK[b.state] - LEDGER_RANK[a.state] || b.reachedAt.localeCompare(a.reachedAt))
    .slice(0, limit)
    .map((e) => ({ id: e.conceptId, label: e.label, state: e.state }));
}

/**
 * Something the learner has already shown is never a gap. The plan prompt
 * says so; this makes the saved plan honour it whatever the model wrote.
 * Queue items stop pointing at the gaps that went.
 */
export function withoutKnownGaps(plan: OutcomePlan, ledger: Pick<LedgerEntry, "conceptId" | "state">[]): OutcomePlan {
  const known = new Set(ledger.filter((e) => e.state === "demonstrated").map((e) => e.conceptId));
  const gaps = plan.gaps.filter((g) => !g.nodeId || !known.has(g.nodeId));
  if (gaps.length === plan.gaps.length) return plan;
  const kept = new Set(gaps.map((g) => g.id));
  const queue = plan.queue.map((q) => (q.gapId && !kept.has(q.gapId) ? { ...q, gapId: null } : q));
  return { ...plan, gaps, queue };
}

/** What the client needs of a held concept to suggest a familiarity. */
export type LedgerConcept = Pick<LedgerEntry, "conceptId" | "label" | "state"> & { outcomeLabel: string | null };

export type FamiliaritySuggestion = { familiarity: Calibration["familiarity"]; reason: string };

/** Ids and labels as one comparable slug: "Back-propagation" and "back_propagation" meet. */
function slug(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

/**
 * A pre-fill for Learner Calibration when what this resource teaches overlaps
 * meaningfully with the ledger. Resource concepts are named by the reader, not
 * the planner, so they match a ledger entry by id or label slug. It is only a
 * starting point the learner can change, so it never claims more than
 * "used it" and stays quiet on a thin overlap.
 */
export function familiaritySuggestion(concepts: readonly Pick<ResourceConcept, "id" | "label" | "role">[], ledger: readonly LedgerConcept[]): FamiliaritySuggestion | null {
  const taught = concepts.filter((c) => c.role !== "assumed");
  if (!taught.length) return null;
  const bySlug = new Map<string, LedgerConcept>();
  for (const e of ledger) {
    for (const key of [slug(e.conceptId), slug(e.label)]) {
      const held = bySlug.get(key);
      if (!held || LEDGER_RANK[e.state] > LEDGER_RANK[held.state]) bySlug.set(key, e);
    }
  }
  const matched = new Map<string, LedgerConcept>();
  for (const c of taught) {
    const e = bySlug.get(slug(c.id)) ?? bySlug.get(slug(c.label));
    if (e) matched.set(e.conceptId, e);
  }
  const all = [...matched.values()];
  const shown = all.filter((e) => e.state === "demonstrated");

  let familiarity: Calibration["familiarity"];
  let named: LedgerConcept[];
  if (shown.length >= 2 && shown.length * 2 >= taught.length) [familiarity, named] = ["used-it", shown];
  else if (all.length >= 2 && all.length * 3 >= taught.length) [familiarity, named] = ["heard-of-it", all];
  else return null;

  const verb = familiarity === "used-it" ? "shown" : "worked on";
  const where = new Set(named.map((e) => e.outcomeLabel));
  const only = where.size === 1 ? [...where][0] : null;
  return {
    familiarity,
    reason: `You’ve already ${verb} ${listLabels(named.map((e) => e.label))}${only ? ` in “${only}”` : " in other outcomes"}, so Broadly started you here. Change it if it’s off.`,
  };
}

function listLabels(labels: string[]): string {
  const [a, b] = labels;
  if (labels.length === 1) return a!;
  if (labels.length === 2) return `${a} and ${b}`;
  return `${a}, ${b} and ${labels.length - 2 === 1 ? "one more idea" : `${labels.length - 2} more ideas`}`;
}
