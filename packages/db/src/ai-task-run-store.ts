import { eq, and, desc } from "drizzle-orm";
import type { BroadlyDatabase } from "./postgres-learning-resource-import-store.js";
import * as schema from "./schema.js";

export const FailureClass = {
  Provider: "provider",
  Schema: "schema",
  Quality: "quality",
  SafetyPrivacy: "safety_privacy",
  Staleness: "staleness",
  UserCorrected: "user_corrected",
} as const;
export type FailureClass = (typeof FailureClass)[keyof typeof FailureClass];

export const ValidationStatus = {
  Succeeded: "succeeded",
  Failed: "failed",
} as const;
export type ValidationStatus = (typeof ValidationStatus)[keyof typeof ValidationStatus];

export interface AiTaskRunRecord {
  readonly runId: string;
  readonly taskName: string;
  readonly taskVersion: string;
  readonly promptVersion: string;
  readonly schemaVersion: string;
  readonly model: string;
  readonly workspaceId: string | null;
  readonly learnerId: string | null;
  readonly aggregateId: string | null;
  readonly validationStatus: ValidationStatus;
  readonly failureClass: FailureClass | null;
  readonly failureMessage: string | null;
  readonly inputTokens: number | null;
  readonly outputTokens: number | null;
  readonly costUsd: string | null;
  readonly latencyMs: number;
  readonly traceId: string;
  readonly spanId: string;
  readonly createdAt: string;
}

export interface AiTaskRunStore {
  recordRun(run: AiTaskRunRecord): Promise<void>;
  listForAggregate(aggregateId: string): Promise<readonly AiTaskRunRecord[]>;
}

export class DrizzleAiTaskRunStore implements AiTaskRunStore {
  constructor(private readonly db: BroadlyDatabase) {}

  async recordRun(run: AiTaskRunRecord): Promise<void> {
    await this.db.insert(schema.aiTaskRuns).values(run);
  }

  async listForAggregate(aggregateId: string): Promise<readonly AiTaskRunRecord[]> {
    const rows = await this.db
      .select()
      .from(schema.aiTaskRuns)
      .where(and(eq(schema.aiTaskRuns.aggregateId, aggregateId)))
      .orderBy(desc(schema.aiTaskRuns.createdAt));
    return rows.map(rowToRecord);
  }
}

export class InMemoryAiTaskRunStore implements AiTaskRunStore {
  private readonly runs: AiTaskRunRecord[] = [];

  async recordRun(run: AiTaskRunRecord): Promise<void> {
    this.runs.push(run);
  }

  async listForAggregate(aggregateId: string): Promise<readonly AiTaskRunRecord[]> {
    return this.runs.filter((r) => r.aggregateId === aggregateId);
  }

  snapshot(): readonly AiTaskRunRecord[] {
    return [...this.runs];
  }
}

function rowToRecord(row: typeof schema.aiTaskRuns.$inferSelect): AiTaskRunRecord {
  return {
    runId: row.runId,
    taskName: row.taskName,
    taskVersion: row.taskVersion,
    promptVersion: row.promptVersion,
    schemaVersion: row.schemaVersion,
    model: row.model,
    workspaceId: row.workspaceId,
    learnerId: row.learnerId,
    aggregateId: row.aggregateId,
    validationStatus: row.validationStatus as ValidationStatus,
    failureClass: (row.failureClass as FailureClass | null) ?? null,
    failureMessage: row.failureMessage,
    inputTokens: row.inputTokens,
    outputTokens: row.outputTokens,
    costUsd: row.costUsd,
    latencyMs: row.latencyMs,
    traceId: row.traceId,
    spanId: row.spanId,
    createdAt: row.createdAt,
  };
}
