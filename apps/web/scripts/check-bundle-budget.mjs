import { gzipSync } from "node:zlib";
import { readFile, readdir, stat } from "node:fs/promises";
import { join } from "node:path";

const KIB = 1024;
// Budgets are gzip bytes at 110% of the measured current build (10% headroom).
// Any feature addition growing the bundle by more than 10% fails the gate.
const INITIAL_JS_BUDGET = 178_318; // current: 162,107 gzip bytes
const MAX_LAZY_JS_BUDGET = 1_068_490; // current largest chunk: CircuitStudioApp, 971,354 gzip bytes
const CSS_BUDGET = 30_982; // current: 28,165 gzip bytes

const dist = new URL("../dist/", import.meta.url);
const html = await readFile(new URL("index.html", dist), "utf8");
const initialAssetNames = [
  ...html.matchAll(/<(?:script|link)[^>]+(?:src|href)="\/assets\/([^"]+\.js)"/g),
].map((match) => match[1]);
if (initialAssetNames.length === 0)
  throw new Error("bundle budget: index.html has no initial JavaScript");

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
const sizes = new Map(jsAssets.map((asset) => [asset.name, asset.bytes]));
const initialJsBytes = initialAssetNames.reduce((sum, name) => sum + (sizes.get(name) ?? 0), 0);
const largestJs = [...jsAssets].sort((left, right) => right.bytes - left.bytes)[0];
const cssBytes = cssAssets.reduce((sum, asset) => sum + asset.bytes, 0);

const failures = [];
if (initialJsBytes > INITIAL_JS_BUDGET)
  failures.push(`initial JS gzip ${initialJsBytes} > ${INITIAL_JS_BUDGET}`);
if (!largestJs) failures.push("no JavaScript chunks emitted");
else if (largestJs.bytes > MAX_LAZY_JS_BUDGET)
  failures.push(`largest chunk gzip ${largestJs.name} ${largestJs.bytes} > ${MAX_LAZY_JS_BUDGET}`);
if (cssBytes > CSS_BUDGET) failures.push(`CSS gzip ${cssBytes} > ${CSS_BUDGET}`);

console.log("bundle budget (gzip):", {
  initialJsKiB: Math.round(initialJsBytes / KIB),
  largestChunk: largestJs
    ? `${largestJs.name} (${Math.round(largestJs.bytes / KIB)} KiB)`
    : "missing",
  cssKiB: Math.round(cssBytes / KIB),
});
if (failures.length) throw new Error(`bundle budget failed: ${failures.join("; ")}`);
