import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getTableName } from "drizzle-orm";
import {
  learningEvents,
  learningResourceProjections,
  outboxRecords,
} from "../schema.js";
import {
  DrizzleLearningResourceImportStore,
  createLearningResourceImportStore,
} from "../postgres-learning-resource-import-store.js";
import {
  createOutcomeCandidateProjectionStore,
  DrizzleOutcomeCandidateProjectionStore,
} from "../outcome-candidate-projection-store.js";

describe("Drizzle learning resource import schema", () => {
  it("defines the event, projection, and outbox tables used by the import ledger", () => {
    expect(getTableName(learningEvents)).toBe("learning_events");
    expect(getTableName(learningResourceProjections)).toBe("learning_resource_projections");
    expect(getTableName(outboxRecords)).toBe("outbox_records");
  });

  it("keeps the reviewed migration for the import ledger in Git", () => {
    const migrationPath = join(
      process.cwd(),
      "packages/db/migrations/0000_learning_resource_import_ledger.sql",
    );

    expect(existsSync(migrationPath)).toBe(true);
    const migration = readFileSync(migrationPath, "utf8");
    expect(migration).toContain('CREATE TABLE "learning_events"');
    expect(migration).toContain('CREATE TABLE "learning_resource_projections"');
    expect(migration).toContain('CREATE TABLE "outbox_records"');
    expect(migration).toContain(
      'CONSTRAINT "learning_resource_projections_pk" PRIMARY KEY("workspace_id","resource_id")',
    );
    expect(migration).toContain('REFERENCES "public"."learning_events"("event_id")');
    expect(migration).toContain("ON DELETE cascade");
  });
});

describe("createLearningResourceImportStore", () => {
  it("uses the Drizzle Postgres store when DATABASE_URL is configured", () => {
    const store = createLearningResourceImportStore({
      DATABASE_URL: "postgres://user:pass@example.neon.tech/broadly?sslmode=require",
    });

    expect(store).toBeInstanceOf(DrizzleLearningResourceImportStore);
  });
});

describe("createOutcomeCandidateProjectionStore", () => {
  it("uses the Drizzle Postgres adapter when DATABASE_URL is configured", () => {
    const store = createOutcomeCandidateProjectionStore({
      DATABASE_URL: "postgres://user:pass@example.neon.tech/broadly?sslmode=require",
    });

    expect(store).toBeInstanceOf(DrizzleOutcomeCandidateProjectionStore);
  });

  it("returns null when projection reads are not configured", () => {
    expect(createOutcomeCandidateProjectionStore({})).toBeNull();
  });
});
