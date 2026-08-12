import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config.ts";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "node",
      include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
      exclude: ["src/**/*.rendered.test.ts", "src/**/*.rendered.test.tsx"],
      maxWorkers: 4,
      setupFiles: ["./src/test/setup.ts"],
      testTimeout: 10_000,
    },
  }),
);
