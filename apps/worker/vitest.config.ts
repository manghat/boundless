import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    name: "worker",
    include: ["src/**/__tests__/**/*.test.ts"],
    environment: "node",
  },
});
