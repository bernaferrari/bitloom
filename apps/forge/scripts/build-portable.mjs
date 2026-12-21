import { build } from "vite";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const bundle = await build({
  root,
  build: {
    write: false,
    modulePreload: false,
    cssCodeSplit: false,
    assetsInlineLimit: Number.MAX_SAFE_INTEGER,
    rolldownOptions: { output: { codeSplitting: false } },
  },
});
const scripts = bundle.output.filter((x) => x.type === "chunk");
const sheets = bundle.output.filter((x) => x.fileName.endsWith(".css"));
if (scripts.length !== 1 || sheets.length !== 1)
  throw new Error(
    "Unexpected portable build assets: " + bundle.output.map((x) => x.fileName).join(", "),
  );
const icon = await readFile(resolve(root, "public/icon.svg"), "utf8");
const iconUri = "data:image/svg+xml;base64," + Buffer.from(icon).toString("base64");
const page = (await readFile(resolve(root, "index.html"), "utf8"))
  .replace(/\s*<link\b[^>]*>/g, "")
  .replace(
    "</head>",
    () =>
      '<link rel="icon" href="' +
      iconUri +
      '"><style>' +
      sheets[0].source.replace(/<\/style/gi, "<\\/style") +
      "</style></head>",
  )
  .replace(
    /<script type="module" src="\/src\/main\.tsx"><\/script>/,
    () =>
      '<script type="module">' +
      scripts[0].code.replaceAll("./icon.svg", iconUri).replace(/<\/script/gi, "<\\/script") +
      "</script>",
  );
if (page.includes('src="/src/main.tsx"') || page.length < scripts[0].code.length)
  throw new Error("Missing entry script");
const folder = resolve(root, "dist-portable");
await mkdir(folder, { recursive: true });
await writeFile(resolve(folder, "Logigood.html"), page);
console.log("Portable game saved in dist-portable/Logigood.html");
