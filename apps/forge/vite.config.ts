import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "./",
  server: { host: "127.0.0.1", port: 5180 },
  // some exhaustive game-logic checks (e.g. Turing machines running 5000 steps) need headroom under load
  test: { testTimeout: 20000 },
});
