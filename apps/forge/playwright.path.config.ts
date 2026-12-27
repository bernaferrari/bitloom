import { defineConfig } from "@playwright/test";
import common from "./playwright.config";

// Run after build:forge. Serve the same production chunks to every engine.
const baseURL = "http://127.0.0.1:45979";
export default defineConfig({
  ...common,
  testMatch: [
    "computer-path.spec.ts",
    "processor-lab.spec.ts",
    "forwarding-lab.spec.ts",
    "review-class.spec.ts",
    "accessible-circuit.spec.ts",
  ],
  use: { ...common.use, baseURL },
  expect: { timeout: 30_000 },
  webServer: {
    url: baseURL,
    command: "pnpm exec vite preview --host 127.0.0.1 --port 45979 --strictPort",
    timeout: 120_000,
  },
  projects: [
    ...common.projects!,
    { name: "firefox", use: { browserName: "firefox" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
});
