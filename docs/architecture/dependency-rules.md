# Dependency Direction Rules

Import direction: `apps → packages`. Within packages, the allowed fan-in order is:

```
apps/web, apps/worker
  → packages/workflows
      → packages/domain, packages/db, packages/ai-tasks, packages/observability
  → packages/db
      → packages/domain
  → packages/ai-tasks
      → packages/domain, packages/observability
  → packages/observability
      → packages/domain
  → packages/ui
      (no shared-package dependencies)
  → packages/evals
      → packages/domain, packages/ai-tasks

packages/domain
  → nothing (no app, db, AI, workflow, observability, or UI imports)
```

## Enforcement

`packages/domain` has a test (`no-external-imports.test.ts`) that fails if any source file imports a non-relative, non-node-builtin specifier. Run `bun run vitest run packages/domain` to verify.

## References

- [Architecture blueprint](./blueprint.md)
- [ADR 0025: Clean monorepo module boundaries](../adr/0025-clean-monorepo-module-boundaries.md)
