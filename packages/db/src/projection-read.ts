import { isValidAuthContext, type AuthContext, type WorkspaceId } from "@broadly/domain";

export const ProjectionReadError = {
  MissingAuthContext: "missing-auth-context",
  InvalidScope: "invalid-scope",
  WorkspaceLeak: "workspace-leak",
} as const;

export type ProjectionReadError =
  (typeof ProjectionReadError)[keyof typeof ProjectionReadError];

export interface WorkspaceScopedRow {
  readonly workspaceId: WorkspaceId;
}

export type WorkspaceProjectionLoader<TRow extends WorkspaceScopedRow> = (
  workspaceId: WorkspaceId,
) => Promise<readonly TRow[]>;

export type ProjectionReadResult<TRow extends WorkspaceScopedRow> =
  | { status: "ok"; rows: readonly TRow[] }
  | { status: "error"; error: ProjectionReadError };

export async function readWorkspaceProjection<TRow extends WorkspaceScopedRow>(
  ctx: AuthContext,
  loader: WorkspaceProjectionLoader<TRow>,
): Promise<ProjectionReadResult<TRow>> {
  if (ctx === undefined || ctx === null) {
    return { status: "error", error: ProjectionReadError.MissingAuthContext };
  }
  if (!isValidAuthContext(ctx)) {
    return { status: "error", error: ProjectionReadError.InvalidScope };
  }
  const rows = await loader(ctx.workspaceId);
  if (rows.some((row) => row.workspaceId !== ctx.workspaceId)) {
    return { status: "error", error: ProjectionReadError.WorkspaceLeak };
  }
  return { status: "ok", rows };
}
