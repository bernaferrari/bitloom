import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "./",
  // Only the app is a development entry. Offline builds contain an already
  // bundled copy of React and must stay out of dependency discovery.
  optimizeDeps: { entries: ["index.html"] },
  server: { host: "127.0.0.1", port: 5180 },
  // some exhaustive game-logic checks (e.g. Turing machines running 5000 steps) need headroom under load
  test: { testTimeout: 20000 },
});
