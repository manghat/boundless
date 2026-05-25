export const ActorType = {
  Learner: "learner",
  System: "system",
  Ai: "ai",
} as const;

export type ActorType = (typeof ActorType)[keyof typeof ActorType];

export type LearnerId = string;
export type WorkspaceId = string;
export type SessionId = string;

export interface AuthContext {
  readonly learnerId: LearnerId;
  readonly workspaceId: WorkspaceId;
  readonly sessionId: SessionId;
  readonly actorType: ActorType;
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

function isValidActorType(value: unknown): value is ActorType {
  return Object.values(ActorType).includes(value as ActorType);
}

export function isValidAuthContext(value: unknown): value is AuthContext {
  if (value === null || typeof value !== "object") return false;
  const ctx = value as Record<string, unknown>;
  return (
    isNonEmptyString(ctx.learnerId) &&
    isNonEmptyString(ctx.workspaceId) &&
    isNonEmptyString(ctx.sessionId) &&
    isValidActorType(ctx.actorType)
  );
}
