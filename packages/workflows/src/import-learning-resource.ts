import { CommandName, type AuthContext } from "@broadly/domain";
import type {
  LearningResourceImportRecord,
  LearningResourceImportStore,
} from "@broadly/db";
import { dispatchCommand, type CommandResult } from "./command-boundary.js";

export type ImportLearningResourcePayload = {
  readonly resourceUrl: string;
};

export type ImportLearningResourceFailure =
  | { readonly ok: false; readonly kind: "no-transcript"; readonly message: string }
  | { readonly ok: false; readonly kind: "unsupported"; readonly message: string }
  | { readonly ok: false; readonly kind: "private"; readonly message: string }
  | { readonly ok: false; readonly kind: "network"; readonly message: string };

export type ImportLearningResourceSuccess = {
  readonly ok: true;
  readonly resource: LearningResourceImportRecord;
  readonly resourceId: string;
  readonly projectionVersion: number;
  readonly eventId: string;
  readonly outboxId: string;
};

export type ImportLearningResourceValue =
  | ImportLearningResourceSuccess
  | ImportLearningResourceFailure;

export type ImportLearningResourceDeps = {
  readonly importResource: (
    resourceUrl: string,
  ) => Promise<{ readonly ok: true; readonly resource: LearningResourceImportRecord } | ImportLearningResourceFailure>;
  readonly store: LearningResourceImportStore;
};

export async function handleImportLearningResource(
  ctx: AuthContext,
  payload: ImportLearningResourcePayload,
  deps: ImportLearningResourceDeps,
): Promise<CommandResult<ImportLearningResourceValue>> {
  return dispatchCommand(
    ctx,
    { name: CommandName.ImportLearningResource, payload },
    async (scopedCtx, commandPayload) => {
      const imported = await deps.importResource(commandPayload.resourceUrl);
      if (!imported.ok) return imported;

      const persisted = await deps.store.persistImportedResource({
        ctx: scopedCtx,
        resource: imported.resource,
      });

      return {
        ok: true,
        resource: imported.resource,
        resourceId: persisted.resourceId,
        projectionVersion: persisted.projection.projectionVersion,
        eventId: persisted.event.eventId,
        outboxId: persisted.outbox.outboxId,
      };
    },
  );
}
