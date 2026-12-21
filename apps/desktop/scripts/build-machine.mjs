import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { build } from "vite";

const dir = resolve(import.meta.dirname, "../out/machine");
const index = resolve(dir, "renderer/index.html");
const html = await readFile(index, "utf8");
// The offline target uses the system fallbacks. Leave Forge web fonts alone.
await writeFile(index, html.replace(/<link\b[^>]*href="https?:\/\/[^"]+"[^>]*>/g, ""));
await build({
  configFile: false,
  build: {
    outDir: dir,
    emptyOutDir: false,
    target: "node22",
    copyPublicDir: false,
    lib: {
      entry: resolve(import.meta.dirname, "../electron/machine.ts"),
      formats: ["cjs"],
      fileName: () => "main.cjs",
    },
    rollupOptions: { external: ["electron", /^node:/] },
  },
});
const { version } = JSON.parse(
  await readFile(resolve(import.meta.dirname, "../package.json"), "utf8"),
);
await writeFile(
  resolve(dir, "package.json"),
  JSON.stringify(
    {
      name: "logigood-playtest",
      productName: "Logigood Playtest",
      private: true,
      version,
      main: "main.cjs",
      description: "Offline circuit playground",
      author: "Logigood contributors",
    },
    null,
    2,
  ) + "\n",
);
