import { defineConfig } from "vite";
import solid from "vite-plugin-solid";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";

export default defineConfig({
  plugins: [solid({ hot: false }), tailwindcss()],
  resolve: {
    dedupe: ["solid-js", "solid-js/web", "solid-js/store"],
    alias: [
      { find: "solid-js/web", replacement: resolve(__dirname, "node_modules/solid-js/web") },
      { find: "solid-js/store", replacement: resolve(__dirname, "node_modules/solid-js/store") },
      { find: "solid-js/html", replacement: resolve(__dirname, "node_modules/solid-js/html") },
      { find: "solid-js/h", replacement: resolve(__dirname, "node_modules/solid-js/h") },
      { find: "solid-js", replacement: resolve(__dirname, "node_modules/solid-js") },

      {
        find: "@signal-foundry/core",
        replacement: resolve(__dirname, "../../packages/core/src/index.ts"),
      },
      {
        find: "@signal-foundry/project-model",
        replacement: resolve(__dirname, "../../packages/project-model/src/index.ts"),
      },
      {
        find: "@signal-foundry/collab",
        replacement: resolve(__dirname, "../../packages/collab/src/index.ts"),
      },
      {
        find: "@signal-foundry/renderer",
        replacement: resolve(__dirname, "../../packages/renderer/src/index.ts"),
      },
      {
        find: "@signal-foundry/components",
        replacement: resolve(__dirname, "../../packages/components/src/index.ts"),
      },
      {
        find: "@signal-foundry/simulator-js",
        replacement: resolve(__dirname, "../../packages/simulator-js/src/index.ts"),
      },
      {
        find: "@signal-foundry/ui/styles.css",
        replacement: resolve(__dirname, "../../packages/ui/src/styles.css"),
      },
      {
        find: "@signal-foundry/ui",
        replacement: resolve(__dirname, "../../packages/ui/src/index.ts"),
      },
      {
        find: "@signal-foundry/simulator-wasm",
        replacement: resolve(__dirname, "../../packages/simulator-wasm/src/index.ts"),
      },
      {
        find: "@signal-foundry/hdl",
        replacement: resolve(__dirname, "../../packages/hdl/src/index.ts"),
      },
      {
        find: "@signal-foundry/logisim-compat",
        replacement: resolve(__dirname, "../../packages/logisim-compat/src/index.ts"),
      },
      {
        find: "@signal-foundry/agent-runtime",
        replacement: resolve(__dirname, "../../packages/agent-runtime/src/index.ts"),
      },
      {
        find: "@signal-foundry/starlark-wasm",
        replacement: resolve(__dirname, "../../packages/starlark-wasm/src/index.ts"),
      },

    ],
  },
  server: {
    host: "127.0.0.1",
    port: 5174,
    strictPort: true,
  },
  assetsInclude: ["**/*.wasm"],
  build: {
    target: "es2022",
    outDir: "dist",
    sourcemap: true,
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
  },
});
