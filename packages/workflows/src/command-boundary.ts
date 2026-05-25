import { CommandName, isValidAuthContext, type AuthContext } from "@broadly/domain";

export const CommandRejectionReason = {
  MissingAuthContext: "missing-auth-context",
  InvalidScope: "invalid-scope",
  UnknownCommand: "unknown-command",
} as const;

export type CommandRejectionReason =
  (typeof CommandRejectionReason)[keyof typeof CommandRejectionReason];

export interface CommandEnvelope<TPayload> {
  readonly name: CommandName;
  readonly payload: TPayload;
}

export type CommandHandler<TPayload, TResult> = (
  ctx: AuthContext,
  payload: TPayload,
) => Promise<TResult>;

export type CommandResult<TResult> =
  | { status: "accepted"; value: TResult }
  | { status: "rejected"; reason: CommandRejectionReason };

function isKnownCommand(name: unknown): name is CommandName {
  return typeof name === "string" && Object.values(CommandName).includes(name as CommandName);
}

export async function dispatchCommand<TPayload, TResult>(
  ctx: AuthContext,
  envelope: CommandEnvelope<TPayload>,
  handler: CommandHandler<TPayload, TResult>,
): Promise<CommandResult<TResult>> {
  if (ctx === undefined || ctx === null) {
    return { status: "rejected", reason: CommandRejectionReason.MissingAuthContext };
  }
  if (!isValidAuthContext(ctx)) {
    return { status: "rejected", reason: CommandRejectionReason.InvalidScope };
  }
  if (!isKnownCommand(envelope.name)) {
    return { status: "rejected", reason: CommandRejectionReason.UnknownCommand };
  }
  const value = await handler(ctx, envelope.payload);
  return { status: "accepted", value };
}
