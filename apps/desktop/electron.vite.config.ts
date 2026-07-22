import { defineConfig, externalizeDepsPlugin } from "electron-vite";
import { resolve } from "node:path";

export default defineConfig({
  main: {
    plugins: [externalizeDepsPlugin()],
    build: {
      outDir: "dist-electron",
      emptyOutDir: false,
      lib: {
        entry: resolve(__dirname, "electron/main.ts"),
      },
      rollupOptions: {
        output: {
          entryFileNames: "main.js",
          format: "es",
        },
      },
    },
  },
  preload: {
    plugins: [externalizeDepsPlugin()],
    build: {
      outDir: "dist-electron",
      emptyOutDir: false,
      lib: {
        entry: resolve(__dirname, "electron/preload.ts"),
      },
      rollupOptions: {
        output: {
          entryFileNames: "preload.mjs",
          format: "es",
        },
      },
    },
  },
  renderer: {
    root: resolve(__dirname, "../web"),
    build: {
      outDir: resolve(__dirname, "dist-renderer"),
      emptyOutDir: true,
      rollupOptions: {
        input: resolve(__dirname, "../web/index.html"),
      },
    },
  },
});
