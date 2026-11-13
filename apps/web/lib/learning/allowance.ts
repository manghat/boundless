/**
 * Who may add another Learning Resource. Pure: `importResource` gathers the
 * inputs and enforces the decision.
 */

export const IMPORT_CAP = 3;

/**
 * Why something was refused. `sign-in-to-continue` is a guest at a limit:
 * the UI offers sign-in (their work comes with them) rather than a dead end.
 */
export type DenialReason = "limit-reached" | "sign-in-to-continue";

export type ImportDecision =
  | { kind: "existing" }
  | { kind: "reuse" }
  | { kind: "watch" }
  | { kind: "denied"; reason: DenialReason; message: string };

export type ImportInputs = {
  isOwner: boolean;
  /** A guest never starts a fresh watch (the expensive call); a video already understood is free to reuse. */
  isGuest?: boolean;
  /** Resources the learner already holds. */
  heldCount: number;
  /** The learner already holds this exact video. */
  alreadyHeld: boolean;
  /** Another learner's understanding of this video can be reused. */
  understoodElsewhere: boolean;
};

export const LIMIT_REACHED_MESSAGE = `You've filled your ${IMPORT_CAP} videos for now. Everything you've started is still here to keep studying, and you're welcome to pick any of them back up.`;

export const GUEST_WATCH_MESSAGE = "Broadly hasn't watched this one yet. Sign in with Google and it will watch it for you. Everything you've started comes with you.";

export function decideImport({ isOwner, isGuest = false, heldCount, alreadyHeld, understoodElsewhere }: ImportInputs): ImportDecision {
  if (alreadyHeld) return { kind: "existing" };
  if (isGuest && !understoodElsewhere) return { kind: "denied", reason: "sign-in-to-continue", message: GUEST_WATCH_MESSAGE };
  if (isOwner) return { kind: understoodElsewhere ? "reuse" : "watch" };
  if (heldCount >= IMPORT_CAP) return { kind: "denied", reason: "limit-reached", message: LIMIT_REACHED_MESSAGE };
  return { kind: understoodElsewhere ? "reuse" : "watch" };
}

/** What the desk shows a learner: videos left under the cap, or null for owners (no limit to show). */
export function remainingAllowance({ isOwner, heldCount }: { isOwner: boolean; heldCount: number }): { cap: number; remaining: number } | null {
  if (isOwner) return null;
  return { cap: IMPORT_CAP, remaining: Math.max(0, IMPORT_CAP - heldCount) };
}

/** Case-insensitive membership in a comma-separated owner list (BROADLY_OWNER_EMAILS). */
export function isOwnerEmail(email: string | null | undefined, list: string | undefined): boolean {
  if (!email || !list) return false;
  const target = email.trim().toLowerCase();
  return list.split(",").some((e) => e.trim().toLowerCase() === target);
}
