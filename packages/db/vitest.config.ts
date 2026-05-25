import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    name: "db",
    include: ["src/**/__tests__/**/*.test.ts"],
  },
});
