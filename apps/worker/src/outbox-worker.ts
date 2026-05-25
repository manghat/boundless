import type { OutboxProcessor } from "@broadly/db";
import { dispatchOutboxMessage, type WorkflowRegistry } from "@broadly/workflows";

export interface OutboxWorkerLogEntry {
  readonly level: "info" | "warn" | "error";
  readonly msg: string;
  readonly outboxId?: string;
  readonly eventName?: string;
  readonly attempts?: number;
  readonly error?: string;
}

export interface OutboxWorkerOptions {
  readonly processor: OutboxProcessor;
  readonly registry: WorkflowRegistry;
  readonly pollIntervalMs: number;
  readonly maxAttempts: number;
  readonly backoffDelayMs: (attempts: number) => number;
  readonly now: () => Date;
  readonly log?: (entry: OutboxWorkerLogEntry) => void;
}

/**
 * Single-tick processing — claim the next available message, dispatch it,
 * and update the outbox row. Returns the dispatched outboxId (or null when
 * the queue is empty) so callers can drive tight test loops.
 */
export async function processNextOutboxMessage(
  options: OutboxWorkerOptions,
): Promise<string | null> {
  const { processor, registry, maxAttempts, backoffDelayMs: backoff, now, log } = options;
  const claimedAt = now();
  const message = await processor.claimNext(claimedAt);
  if (!message) return null;

  const outcome = await dispatchOutboxMessage(message, registry);

  if (outcome.status === "processed") {
    await processor.markProcessed(message.outboxId, now());
    log?.({ level: "info", msg: "outbox.processed", outboxId: message.outboxId, eventName: message.eventName, attempts: message.attempts });
    return message.outboxId;
  }

  if (outcome.status === "terminal_failure") {
    await processor.markTerminalFailed(message.outboxId, outcome.error, now());
    log?.({ level: "error", msg: "outbox.terminal_failure", outboxId: message.outboxId, eventName: message.eventName, attempts: message.attempts, error: outcome.error });
    return message.outboxId;
  }

  if (message.attempts >= maxAttempts) {
    await processor.markTerminalFailed(message.outboxId, outcome.error, now());
    log?.({ level: "error", msg: "outbox.exhausted_retries", outboxId: message.outboxId, eventName: message.eventName, attempts: message.attempts, error: outcome.error });
    return message.outboxId;
  }

  const nextAvailableAt = new Date(now().getTime() + backoff(message.attempts));
  await processor.markRetryable(message.outboxId, outcome.error, nextAvailableAt);
  log?.({ level: "warn", msg: "outbox.retryable_failure", outboxId: message.outboxId, eventName: message.eventName, attempts: message.attempts, error: outcome.error });
  return message.outboxId;
}

/**
 * Long-running poll loop. Sleeps `pollIntervalMs` when the queue is empty
 * and exits cleanly when the abort signal is fired.
 */
export async function runOutboxWorker(
  options: OutboxWorkerOptions,
  signal: AbortSignal,
): Promise<void> {
  while (!signal.aborted) {
    let processedId: string | null = null;
    try {
      processedId = await processNextOutboxMessage(options);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      options.log?.({ level: "error", msg: "outbox.processor_error", error: errorMessage });
    }

    if (processedId === null) {
      await sleep(options.pollIntervalMs, signal);
    }
  }
}

async function sleep(ms: number, signal: AbortSignal): Promise<void> {
  if (signal.aborted) return;
  await new Promise<void>((resolve) => {
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      signal.removeEventListener("abort", onAbort);
      resolve();
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}
