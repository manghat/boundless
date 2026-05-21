import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    name: "ai-tasks",
    include: ["src/**/__tests__/**/*.test.ts"],
  },
});
