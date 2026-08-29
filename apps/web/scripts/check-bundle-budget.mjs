import { gzipSync } from "node:zlib";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";

const KIB = 1024;
// Budgets are gzip bytes at 110% of the measured current build (10% headroom).
// Any feature addition growing the bundle by more than 10% fails the gate.
const INITIAL_JS_BUDGET = 178_318; // current: 162,107 gzip bytes
// Target per-lazy-chunk budget: 300 KiB (307,200 bytes), enforced per chunk to
// keep code-splitting discipline. The value below is ratcheted at 110% of the
// measured largest lazy chunk; tighten it toward the target only as chunks are
// actually split down (never straight past a measurement that still exists).
const MAX_LAZY_CHUNK_BUDGET = 1_068_490; // current largest lazy chunk: CircuitStudioApp, 971,354 gzip bytes
const CSS_BUDGET = 30_982; // current: 28,165 gzip bytes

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
const largestLazy = lazyRows.reduce(
  (max, row) => (row.bytes > max.bytes ? row : max),
  lazyRows[0],
);
const cssBytes = cssAssets.reduce((sum, asset) => sum + asset.bytes, 0);

console.log("bundle budget (gzip) summary:", {
  initialChunks: rows.length - lazyRows.length,
  initialKiB: Math.round(totals.initial / KIB),
  lazyChunks: lazyRows.length,
  lazyTotalKiB: Math.round(totals.lazy / KIB),
  largestLazyChunk: largestLazy
    ? `${largestLazy.name} (${(largestLazy.bytes / KIB).toFixed(1)} KiB)`
    : "none",
  cssKiB: Math.round(cssBytes / KIB),
});

const failures = [];
if (totals.initial > INITIAL_JS_BUDGET)
  failures.push(`initial JS gzip ${totals.initial} > ${INITIAL_JS_BUDGET}`);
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
