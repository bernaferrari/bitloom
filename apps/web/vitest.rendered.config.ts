import { defineConfig, mergeConfig } from "vitest/config";
import viteConfig from "./vite.config.ts";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      environment: "jsdom",
      include: ["src/**/*.rendered.test.ts", "src/**/*.rendered.test.tsx"],
      maxWorkers: 2,
      setupFiles: ["./src/test/setup.ts"],
      testTimeout: 10_000,
    },
  }),
);
