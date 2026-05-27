import {
  DrizzleOutboxProcessor,
  DrizzleAiTaskRunStore,
  DrizzleResourceProjectionLoader,
  DrizzleOutcomeCandidateProjectionStore,
  DrizzleResourceFitProjectionStore,
  DEFAULT_MAX_ATTEMPTS,
  backoffDelayMs,
  createNeonDatabase,
} from "@broadly/db";
import {
  createResourceImportFollowUpHandler,
  createResourceFitComputationHandler,
  executeTaskRun,
  type WorkflowRegistry,
} from "@broadly/workflows";
import {
  RESOURCE_UNDERSTANDING_PROMPT_VERSION,
  RESOURCE_UNDERSTANDING_SCHEMA_VERSION,
  resourceUnderstandingTask,
  type ResourceUnderstandingOutput,
} from "@broadly/ai-tasks";
import { runOutboxWorker, type OutboxWorkerOptions } from "./outbox-worker.js";

const databaseUrl = process.env["DATABASE_URL"];
if (!databaseUrl) {
  console.error("DATABASE_URL is not set. Worker cannot start.");
  process.exit(1);
}

const db = createNeonDatabase(databaseUrl);
const processor = new DrizzleOutboxProcessor(db);
const aiTaskRunStore = new DrizzleAiTaskRunStore(db);
const projectionLoader = new DrizzleResourceProjectionLoader(db);
const outcomeProjectionStore = new DrizzleOutcomeCandidateProjectionStore(db);
const fitProjectionStore = new DrizzleResourceFitProjectionStore(db);

const registry: WorkflowRegistry = {
  "resource-import-follow-up": createResourceImportFollowUpHandler({
    aiTaskRunStore,
    projectionLoader,
    outcomeProjectionStore,
  }),
  "resource-fit-computation": createResourceFitComputationHandler({
    aiTaskRunStore,
    projectionLoader,
    fitProjectionStore,
    understandingProvider: async (input) => {
      const result = await executeTaskRun<ResourceUnderstandingOutput>(
        {
          resourceId: input.resourceId,
          title: input.title,
          channelName: input.channelName,
          transcriptText: input.transcriptText,
        },
        { workspaceId: input.workspaceId, aggregateId: input.aggregateId },
        {
          task: resourceUnderstandingTask,
          promptVersion: RESOURCE_UNDERSTANDING_PROMPT_VERSION,
          schemaVersion: RESOURCE_UNDERSTANDING_SCHEMA_VERSION,
          store: aiTaskRunStore,
        },
      );
      if (result.status === "failed") {
        throw new Error(`resource-understanding failed: ${result.error}`);
      }
      return {
        scope: result.output.scope,
        candidateSegments: result.output.candidateSegments,
      };
    },
  }),
};

const options: OutboxWorkerOptions = {
  processor,
  registry,
  pollIntervalMs: 1_000,
  maxAttempts: DEFAULT_MAX_ATTEMPTS,
  backoffDelayMs,
  now: () => new Date(),
  log: (entry) => {
    console.log(JSON.stringify({ ts: new Date().toISOString(), ...entry }));
  },
};

const controller = new AbortController();
const shutdown = (signal: string) => {
  console.log(JSON.stringify({ ts: new Date().toISOString(), level: "info", msg: `received ${signal}, shutting down` }));
  controller.abort();
};
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

console.log(JSON.stringify({ ts: new Date().toISOString(), level: "info", msg: "outbox worker starting" }));

await runOutboxWorker(options, controller.signal);

console.log(JSON.stringify({ ts: new Date().toISOString(), level: "info", msg: "outbox worker stopped" }));
