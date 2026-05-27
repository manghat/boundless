import { and, eq, lte, sql } from "drizzle-orm";
import type { BroadlyDatabase } from "./postgres-learning-resource-import-store.js";
import * as schema from "./schema.js";

export const OutboxStatus = {
  Pending: "pending",
  Processing: "processing",
  Processed: "processed",
  RetryableFailed: "retryable_failed",
  TerminalFailed: "terminal_failed",
} as const;

export type OutboxStatus = (typeof OutboxStatus)[keyof typeof OutboxStatus];

export interface ClaimedOutboxMessage {
  readonly outboxId: string;
  readonly eventId: string;
  readonly eventName: string;
  readonly workspaceId: string;
  readonly attempts: number;
  readonly payload: Record<string, unknown>;
}

export interface OutboxProcessor {
  /**
   * Atomically claim the next available outbox message. Concurrent workers
   * never see the same message twice — implementations must use SKIP LOCKED
   * or an equivalent guard. Returns null when nothing is available.
   */
  claimNext(now: Date): Promise<ClaimedOutboxMessage | null>;
  markProcessed(outboxId: string, now: Date): Promise<void>;
  markRetryable(outboxId: string, error: string, nextAvailableAt: Date): Promise<void>;
  markTerminalFailed(outboxId: string, error: string, now: Date): Promise<void>;
}

export const DEFAULT_MAX_ATTEMPTS = 5;

/**
 * Exponential backoff in milliseconds for the given attempt count.
 * attempt=1 -> 2s, attempt=2 -> 4s, attempt=3 -> 8s, capped at 5 min.
 */
export function backoffDelayMs(attempts: number): number {
  const seconds = Math.min(2 ** attempts, 300);
  return seconds * 1000;
}

export class DrizzleOutboxProcessor implements OutboxProcessor {
  constructor(private readonly db: BroadlyDatabase) {}

  async claimNext(now: Date): Promise<ClaimedOutboxMessage | null> {
    return this.db.transaction(async (tx) => {
      // SELECT ... FOR UPDATE SKIP LOCKED so concurrent workers never claim
      // the same row. Includes retryable_failed messages whose available_at
      // has matured.
      const rows = await tx.execute<{
        outbox_id: string;
        event_id: string;
        event_name: string;
        workspace_id: string;
        attempts: number;
        payload: Record<string, unknown>;
      }>(sql`
        select outbox_id, event_id, event_name, workspace_id, attempts, payload
        from outbox_records
        where status in ('pending', 'retryable_failed')
          and available_at <= ${now.toISOString()}
        order by available_at asc
        limit 1
        for update skip locked
      `);

      const row = rows.rows?.[0] ?? (Array.isArray(rows) ? rows[0] : undefined);
      if (!row) return null;

      await tx
        .update(schema.outboxRecords)
        .set({
          status: OutboxStatus.Processing,
          attempts: row.attempts + 1,
        })
        .where(eq(schema.outboxRecords.outboxId, row.outbox_id));

      return {
        outboxId: row.outbox_id,
        eventId: row.event_id,
        eventName: row.event_name,
        workspaceId: row.workspace_id,
        attempts: row.attempts + 1,
        payload: row.payload,
      };
    });
  }

  async markProcessed(outboxId: string, now: Date): Promise<void> {
    await this.db
      .update(schema.outboxRecords)
      .set({
        status: OutboxStatus.Processed,
        processedAt: now.toISOString(),
        lastError: null,
      })
      .where(eq(schema.outboxRecords.outboxId, outboxId));
  }

  async markRetryable(outboxId: string, error: string, nextAvailableAt: Date): Promise<void> {
    await this.db
      .update(schema.outboxRecords)
      .set({
        status: OutboxStatus.RetryableFailed,
        availableAt: nextAvailableAt.toISOString(),
        lastError: error,
      })
      .where(eq(schema.outboxRecords.outboxId, outboxId));
  }

  async markTerminalFailed(outboxId: string, error: string, now: Date): Promise<void> {
    await this.db
      .update(schema.outboxRecords)
      .set({
        status: OutboxStatus.TerminalFailed,
        processedAt: now.toISOString(),
        lastError: error,
      })
      .where(eq(schema.outboxRecords.outboxId, outboxId));
  }
}

// Quiet the unused import warnings — both are referenced inside the SQL
// builder when extended in tests or downstream queries.
void and;
void lte;

// ----- In-memory implementation (for tests) -----

// The in-memory record needs to mutate `attempts` and `status` as the
// processor advances; the underlying `ClaimedOutboxMessage` declares
// those readonly for external callers. Strip the readonly modifiers
// here so the test-only store can manage its own lifecycle.
export type InMemoryOutboxRecord = {
  -readonly [K in keyof ClaimedOutboxMessage]: ClaimedOutboxMessage[K];
} & {
  status: OutboxStatus;
  availableAt: Date;
  lastError: string | null;
  processedAt: Date | null;
};

export class InMemoryOutboxProcessor implements OutboxProcessor {
  private readonly records: InMemoryOutboxRecord[] = [];

  seed(records: ReadonlyArray<Omit<InMemoryOutboxRecord, "status" | "lastError" | "processedAt">>): void {
    for (const r of records) {
      this.records.push({
        ...r,
        status: OutboxStatus.Pending,
        lastError: null,
        processedAt: null,
      });
    }
  }

  async claimNext(now: Date): Promise<ClaimedOutboxMessage | null> {
    const candidates = this.records
      .filter(
        (r) =>
          (r.status === OutboxStatus.Pending || r.status === OutboxStatus.RetryableFailed) &&
          r.availableAt.getTime() <= now.getTime(),
      )
      .sort((a, b) => a.availableAt.getTime() - b.availableAt.getTime());

    const next = candidates[0];
    if (!next) return null;

    next.status = OutboxStatus.Processing;
    next.attempts = next.attempts + 1;

    return {
      outboxId: next.outboxId,
      eventId: next.eventId,
      eventName: next.eventName,
      workspaceId: next.workspaceId,
      attempts: next.attempts,
      payload: next.payload,
    };
  }

  async markProcessed(outboxId: string, now: Date): Promise<void> {
    const record = this.require(outboxId);
    record.status = OutboxStatus.Processed;
    record.processedAt = now;
    record.lastError = null;
  }

  async markRetryable(outboxId: string, error: string, nextAvailableAt: Date): Promise<void> {
    const record = this.require(outboxId);
    record.status = OutboxStatus.RetryableFailed;
    record.availableAt = nextAvailableAt;
    record.lastError = error;
  }

  async markTerminalFailed(outboxId: string, error: string, now: Date): Promise<void> {
    const record = this.require(outboxId);
    record.status = OutboxStatus.TerminalFailed;
    record.processedAt = now;
    record.lastError = error;
  }

  snapshot(outboxId: string): InMemoryOutboxRecord {
    return { ...this.require(outboxId) };
  }

  private require(outboxId: string): InMemoryOutboxRecord {
    const record = this.records.find((r) => r.outboxId === outboxId);
    if (!record) throw new Error(`Outbox record not found: ${outboxId}`);
    return record;
  }
}
