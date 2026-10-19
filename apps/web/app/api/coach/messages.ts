/**
 * Turning untrusted client messages into safe, bounded model input.
 * Pure — no IO — so it is easy to test. The client sends only text; anything
 * else (files, tool parts, system roles) is ignored.
 */

export type ModelTurn = { role: "user" | "assistant"; content: string };
export type EvidenceTurn = { role: "coach" | "learner"; text: string };

export const MAX_TURN_CHARS = 4000;
export const MAX_TURNS = 60;
/** Learner turns after which we nudge towards "See what I showed". */
export const MAX_LEARNER_TURNS = 30;

function textOf(message: unknown): string {
  if (!message || typeof message !== "object") return "";
  const parts = (message as { parts?: unknown }).parts;
  if (!Array.isArray(parts)) return "";
  return parts
    .map((p) => (p && typeof p === "object" && (p as { type?: unknown }).type === "text" && typeof (p as { text?: unknown }).text === "string" ? (p as { text: string }).text : ""))
    .join("")
    .trim()
    .slice(0, MAX_TURN_CHARS);
}

/** UI messages (from useChat) → alternating model turns that start and end with the learner. */
export function toModelTurns(raw: unknown): ModelTurn[] {
  if (!Array.isArray(raw)) return [];
  const turns: ModelTurn[] = [];
  for (const m of raw.slice(-MAX_TURNS)) {
    const role = m && typeof m === "object" ? (m as { role?: unknown }).role : null;
    if (role !== "user" && role !== "assistant") continue;
    const content = textOf(m);
    if (!content) continue;
    const last = turns[turns.length - 1];
    if (last && last.role === role) last.content = `${last.content}\n\n${content}`.slice(0, MAX_TURN_CHARS * 2);
    else turns.push({ role, content });
  }
  while (turns[0]?.role === "assistant") turns.shift();
  return turns;
}

export function learnerTurnCount(turns: ModelTurn[]): number {
  return turns.filter((t) => t.role === "user").length;
}

/** Messages sent to the assess route → clean evidence turns. */
export function toEvidenceTurns(raw: unknown): EvidenceTurn[] {
  if (!Array.isArray(raw)) return [];
  const out: EvidenceTurn[] = [];
  for (const m of raw.slice(-MAX_TURNS)) {
    if (!m || typeof m !== "object") continue;
    const { role, text } = m as { role?: unknown; text?: unknown };
    if ((role !== "coach" && role !== "learner") || typeof text !== "string") continue;
    const clean = text.trim().slice(0, MAX_TURN_CHARS);
    if (clean) out.push({ role, text: clean });
  }
  return out;
}

export function transcriptFor(turns: EvidenceTurn[]): string {
  return turns.map((t) => `${t.role === "coach" ? "Coach" : "Learner"}: ${t.text}`).join("\n\n");
}

/** How much the learner has actually said — used to avoid "assessing" an empty conversation. */
export function learnerCharCount(turns: EvidenceTurn[]): number {
  return turns.filter((t) => t.role === "learner").reduce((n, t) => n + t.text.length, 0);
}

export const MIN_LEARNER_CHARS = 24;
