import { defineConfig } from "vitest/config";
import { resolve } from "path";

export default defineConfig({
  resolve: {
    alias: {
      "@": resolve(__dirname, "apps/web"),
    },
  },
  test: {
    include: [
      "apps/*/__tests__/**/*.test.ts",
      "apps/*/src/**/__tests__/**/*.test.ts",
      "packages/*/src/**/__tests__/**/*.test.ts",
    ],
    exclude: ["node_modules", ".git", ".worktrees"],
  },
});
