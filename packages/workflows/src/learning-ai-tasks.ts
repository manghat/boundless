import {
  OUTCOME_CANDIDATE_GENERATION_PROMPT_VERSION,
  OUTCOME_CANDIDATE_GENERATION_SCHEMA_VERSION,
  RESOURCE_UNDERSTANDING_PROMPT_VERSION,
  RESOURCE_UNDERSTANDING_SCHEMA_VERSION,
  outcomeCandidateGenerationTask,
  resourceUnderstandingTask,
  type OutcomeCandidateGenerationOutput,
  type ResourceUnderstandingOutput,
} from "@broadly/ai-tasks";
import type { AiTaskRunStore } from "@broadly/db";
import {
  executeTaskRun,
  type ExecuteTaskRunContext,
  type ExecuteTaskRunResult,
} from "./execute-task-run.js";

export interface LearningResourceForAiTasks {
  readonly resourceId: string;
  readonly title: string;
  readonly channelName: string;
  readonly transcriptText: string;
}

export interface LearningAiTaskDeps {
  readonly store: AiTaskRunStore;
}

export function runResourceUnderstanding(
  resource: LearningResourceForAiTasks,
  ctx: ExecuteTaskRunContext,
  deps: LearningAiTaskDeps,
): Promise<ExecuteTaskRunResult<ResourceUnderstandingOutput>> {
  return executeTaskRun<ResourceUnderstandingOutput>(
    {
      resourceId: resource.resourceId,
      title: resource.title,
      channelName: resource.channelName,
      transcriptText: resource.transcriptText,
    },
    ctx,
    {
      task: resourceUnderstandingTask,
      promptVersion: RESOURCE_UNDERSTANDING_PROMPT_VERSION,
      schemaVersion: RESOURCE_UNDERSTANDING_SCHEMA_VERSION,
      store: deps.store,
    },
  );
}

export function runOutcomeCandidateGeneration(
  resource: LearningResourceForAiTasks,
  understanding: ResourceUnderstandingOutput,
  ctx: ExecuteTaskRunContext,
  deps: LearningAiTaskDeps,
): Promise<ExecuteTaskRunResult<OutcomeCandidateGenerationOutput>> {
  return executeTaskRun<OutcomeCandidateGenerationOutput>(
    {
      resourceId: resource.resourceId,
      title: resource.title,
      channelName: resource.channelName,
      transcriptText: resource.transcriptText,
      resourceScope: understanding.scope,
      resourceConcepts: understanding.concepts,
    },
    ctx,
    {
      task: outcomeCandidateGenerationTask,
      promptVersion: OUTCOME_CANDIDATE_GENERATION_PROMPT_VERSION,
      schemaVersion: OUTCOME_CANDIDATE_GENERATION_SCHEMA_VERSION,
      store: deps.store,
    },
  );
}
