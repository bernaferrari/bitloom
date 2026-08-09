import { defineConfig } from "vite";
import solid from "vite-plugin-solid";
import tailwindcss from "@tailwindcss/vite";
import { resolve } from "node:path";

const rootDir = import.meta.dirname;

export default defineConfig({
  plugins: [solid({ hot: false }), tailwindcss()],
  resolve: {
    dedupe: ["solid-js", "solid-js/web", "solid-js/store"],
    alias: [
      { find: "solid-js/web", replacement: resolve(rootDir, "node_modules/solid-js/web") },
      { find: "solid-js/store", replacement: resolve(rootDir, "node_modules/solid-js/store") },
      { find: "solid-js/html", replacement: resolve(rootDir, "node_modules/solid-js/html") },
      { find: "solid-js/h", replacement: resolve(rootDir, "node_modules/solid-js/h") },
      { find: "solid-js", replacement: resolve(rootDir, "node_modules/solid-js") },

      {
        find: "@signal-foundry/core",
        replacement: resolve(rootDir, "../../packages/core/src/index.ts"),
      },
      {
        find: "@signal-foundry/project-model",
        replacement: resolve(rootDir, "../../packages/project-model/src/index.ts"),
      },
      {
        find: "@signal-foundry/collab",
        replacement: resolve(rootDir, "../../packages/collab/src/index.ts"),
      },
      {
        find: "@signal-foundry/renderer",
        replacement: resolve(rootDir, "../../packages/renderer/src/index.ts"),
      },
      {
        find: "@signal-foundry/components",
        replacement: resolve(rootDir, "../../packages/components/src/index.ts"),
      },
      {
        find: "@signal-foundry/simulator-js",
        replacement: resolve(rootDir, "../../packages/simulator-js/src/index.ts"),
      },
      {
        find: "@signal-foundry/ui/styles.css",
        replacement: resolve(rootDir, "../../packages/ui/src/styles.css"),
      },
      {
        find: "@signal-foundry/ui",
        replacement: resolve(rootDir, "../../packages/ui/src/index.ts"),
      },
      {
        find: "@signal-foundry/simulator-wasm",
        replacement: resolve(rootDir, "../../packages/simulator-wasm/src/index.ts"),
      },
      {
        find: "@signal-foundry/hdl",
        replacement: resolve(rootDir, "../../packages/hdl/src/index.ts"),
      },
      {
        find: "@signal-foundry/logisim-compat",
        replacement: resolve(rootDir, "../../packages/logisim-compat/src/index.ts"),
      },
      {
        find: "@signal-foundry/agent-runtime",
        replacement: resolve(rootDir, "../../packages/agent-runtime/src/index.ts"),
      },
      {
        find: "@signal-foundry/starlark-wasm",
        replacement: resolve(rootDir, "../../packages/starlark-wasm/src/index.ts"),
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
});
