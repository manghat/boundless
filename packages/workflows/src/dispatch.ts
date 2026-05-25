import type { ClaimedOutboxMessage } from "@broadly/db";

export type WorkflowDispatchOutcome =
  | { readonly status: "processed" }
  | { readonly status: "retryable_failure"; readonly error: string }
  | { readonly status: "terminal_failure"; readonly error: string };

export type WorkflowStepHandler = (
  message: ClaimedOutboxMessage,
) => Promise<WorkflowDispatchOutcome>;

export type WorkflowRegistry = Readonly<Record<string, WorkflowStepHandler>>;

export class UnknownWorkflowError extends Error {
  constructor(readonly eventName: string) {
    super(`No workflow handler registered for event: ${eventName}`);
    this.name = "UnknownWorkflowError";
  }
}

/**
 * Resolve a workflow handler by the outbox payload's `workflow` field, or
 * fall back to the event name. An unknown workflow is a configuration bug
 * and surfaces as a terminal failure so the outbox row is not silently
 * stuck in a retry loop.
 */
export async function dispatchOutboxMessage(
  message: ClaimedOutboxMessage,
  registry: WorkflowRegistry,
): Promise<WorkflowDispatchOutcome> {
  const workflowName = typeof message.payload["workflow"] === "string"
    ? (message.payload["workflow"] as string)
    : message.eventName;

  const handler = registry[workflowName];
  if (!handler) {
    return {
      status: "terminal_failure",
      error: `No workflow handler registered for workflow "${workflowName}" (event "${message.eventName}")`,
    };
  }

  try {
    return await handler(message);
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    return { status: "retryable_failure", error: errorMessage };
  }
}

/**
 * Initial workflow registry. The resource-import follow-up is a no-op
 * placeholder — issue #21 (AI Task Runner execution) will replace this
 * with a real handler that runs the resource-understanding AI task.
 */
export const DEFAULT_WORKFLOW_REGISTRY: WorkflowRegistry = {
  "resource-import-follow-up": async () => ({ status: "processed" }),
};
