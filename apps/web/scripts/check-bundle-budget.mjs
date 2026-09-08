import { gzipSync } from "node:zlib";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

const KIB = 1024;
// Budgets are gzip bytes at 110% of the measured current build (10% headroom).
// These are user-experience budgets: the core editor is the first large
// capability users request, while the aggregate lazy budget limits the total
// download a session can accumulate as optional routes are opened.
const INITIAL_JS_BUDGET = 178_318; // current: 162,107 gzip bytes
const CORE_EDITOR_LAZY_BUDGET = 307_200; // 300 KiB; current: ~228 KiB gzip
const TOTAL_LAZY_BUDGET = 2_380_800; // 2,325 KiB; current: 2,163,078 gzip bytes
// Keep a broad per-chunk safety ceiling in addition to the core-editor
// threshold. This catches a newly introduced monolith even when aggregate
// headroom happens to hide it.
const MAX_LAZY_CHUNK_BUDGET = 650_000; // 634.8 KiB; current largest: 590,316 gzip bytes
// Responsive visual-system baseline across the Home, editor, assessment,
// analytics, and recovery routes. The route CSS remains demand-loaded; keep
// the same 10% headroom discipline rather than granting an open-ended UI
// exemption.
// Visible Play display adds a pixel grid and non-color signal states. Allow
// 800 bytes for that surface; keep the remaining CSS budget bounded.
const CSS_BUDGET = 45_500; // measured with display: 45,001 gzip bytes

const dist = new URL("../dist/", import.meta.url);

// Initial chunks are eagerly loaded with the page; lazy chunks arrive via
// dynamic import (or worker emission). Prefer the Vite build manifest
// (dist/.vite/manifest.json, emitted when `build.manifest` is enabled): the
// initial set is the transitive static-import closure of the entry chunks,
// and everything else is lazy. Fall back to index.html, whose script tag plus
// modulepreload links list exactly that closure.
let manifest;
try {
  manifest = JSON.parse(await readFile(new URL(".vite/manifest.json", dist), "utf8"));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

let initialNames;
if (manifest) {
  initialNames = new Set(
    manifestInitialFiles(manifest).map((file) => file.slice(file.lastIndexOf("/") + 1)),
  );
} else {
  const html = await readFile(new URL("index.html", dist), "utf8");
  initialNames = new Set(
    [...html.matchAll(/<(?:script|link)[^>]+(?:src|href)="\/assets\/([^"]+\.js)"/g)].map(
      (match) => match[1],
    ),
  );
}
if (initialNames.size === 0) throw new Error("bundle budget: no initial JavaScript chunks found");

const assetsDir = new URL("assets/", dist);
const assetNames = await readdir(assetsDir);
const gzippedSize = async (path) => {
  const bytes = await readFile(path);
  return gzipSync(bytes, { level: 9 }).length;
};
const jsAssets = await Promise.all(
  assetNames
    .filter((name) => name.endsWith(".js"))
    .map(async (name) => ({
      name,
      bytes: await gzippedSize(join(assetsDir.pathname, name)),
      category: initialNames.has(name) ? "initial" : "lazy",
    })),
);
const cssAssets = await Promise.all(
  assetNames
    .filter((name) => name.endsWith(".css"))
    .map(async (name) => ({
      name,
      bytes: await gzippedSize(join(assetsDir.pathname, name)),
    })),
);

const rows = jsAssets.sort(
  (left, right) =>
    (left.category === right.category ? 0 : left.category === "initial" ? -1 : 1) ||
    right.bytes - left.bytes ||
    left.name.localeCompare(right.name),
);
if (rows.length === 0) throw new Error("bundle budget failed: no JavaScript chunks emitted");

const nameWidth = Math.max(...rows.map((row) => row.name.length));
console.log(`bundle budget (gzip), ${rows.length} JS chunks:`);
for (const row of rows)
  console.log(
    `  ${row.name.padEnd(nameWidth)}  ${row.category.padEnd(7)}  ${(row.bytes / KIB).toFixed(1)} KiB`,
  );

const totals = { initial: 0, lazy: 0 };
for (const row of rows) totals[row.category] += row.bytes;
const lazyRows = rows.filter((row) => row.category === "lazy");
const largestLazy = lazyRows.reduce((max, row) => (row.bytes > max.bytes ? row : max), lazyRows[0]);
const coreEditor = lazyRows.find((row) => /^CircuitStudioApp-[^/]+\.js$/.test(row.name));
const cssBytes = cssAssets.reduce((sum, asset) => sum + asset.bytes, 0);

console.log("bundle budget (gzip) summary:", {
  initialChunks: rows.length - lazyRows.length,
  initialKiB: Math.round(totals.initial / KIB),
  lazyChunks: lazyRows.length,
  lazyTotalKiB: Math.round(totals.lazy / KIB),
  coreEditorKiB: coreEditor ? Math.round(coreEditor.bytes / KIB) : "missing",
  coreEditorBudgetKiB: CORE_EDITOR_LAZY_BUDGET / KIB,
  largestLazyChunk: largestLazy
    ? `${largestLazy.name} (${(largestLazy.bytes / KIB).toFixed(1)} KiB)`
    : "none",
  cssKiB: Math.round(cssBytes / KIB),
});

const failures = [];
if (totals.initial > INITIAL_JS_BUDGET)
  failures.push(`initial JS gzip ${totals.initial} > ${INITIAL_JS_BUDGET}`);
if (!coreEditor) failures.push("core editor lazy chunk CircuitStudioApp was not emitted");
else if (coreEditor.bytes > CORE_EDITOR_LAZY_BUDGET)
  failures.push(`core editor lazy gzip ${coreEditor.bytes} > ${CORE_EDITOR_LAZY_BUDGET}`);
if (totals.lazy > TOTAL_LAZY_BUDGET)
  failures.push(`total lazy JS gzip ${totals.lazy} > ${TOTAL_LAZY_BUDGET}`);
for (const row of lazyRows)
  if (row.bytes > MAX_LAZY_CHUNK_BUDGET)
    failures.push(`lazy chunk gzip ${row.name} ${row.bytes} > ${MAX_LAZY_CHUNK_BUDGET}`);
if (cssBytes > CSS_BUDGET) failures.push(`CSS gzip ${cssBytes} > ${CSS_BUDGET}`);
if (failures.length) throw new Error(`bundle budget failed: ${failures.join("; ")}`);

// Walks the manifest's static-import graph from every entry chunk and returns
// the closure's file paths ("assets/<name>.js", relative to dist).
function manifestInitialFiles(manifest) {
  const chunkByFile = new Map(Object.values(manifest).map((chunk) => [chunk.file, chunk]));
  const files = new Set();
  const queue = Object.values(manifest)
    .filter((chunk) => chunk.isEntry)
    .map((chunk) => chunk.file);
  while (queue.length > 0) {
    const file = queue.pop();
    if (!file || files.has(file)) continue;
    files.add(file);
    for (const key of chunkByFile.get(file)?.imports ?? []) {
      const imported = manifest[key];
      if (imported?.file) queue.push(imported.file);
    }
  }
  return [...files];
}
