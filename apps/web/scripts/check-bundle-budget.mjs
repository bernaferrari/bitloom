import { readFile, readdir, stat } from "node:fs/promises";
import { join } from "node:path";

const KIB = 1024;
const INITIAL_JS_BUDGET = 600 * KIB;
const MAX_LAZY_JS_BUDGET = 3_600 * KIB;
const CSS_BUDGET = 180 * KIB;

const dist = new URL("../dist/", import.meta.url);
const html = await readFile(new URL("index.html", dist), "utf8");
const initialAssetNames = [
  ...html.matchAll(/<(?:script|link)[^>]+(?:src|href)="\/assets\/([^"]+\.js)"/g),
].map((match) => match[1]);
if (initialAssetNames.length === 0)
  throw new Error("bundle budget: index.html has no initial JavaScript");

const assetsDir = new URL("assets/", dist);
const assetNames = await readdir(assetsDir);
const jsAssets = await Promise.all(
  assetNames
    .filter((name) => name.endsWith(".js"))
    .map(async (name) => ({
      name,
      bytes: (await stat(join(assetsDir.pathname, name))).size,
    })),
);
const cssAssets = await Promise.all(
  assetNames
    .filter((name) => name.endsWith(".css"))
    .map(async (name) => ({
      name,
      bytes: (await stat(join(assetsDir.pathname, name))).size,
    })),
);
const sizes = new Map(jsAssets.map((asset) => [asset.name, asset.bytes]));
const initialJsBytes = initialAssetNames.reduce((sum, name) => sum + (sizes.get(name) ?? 0), 0);
const largestJs = [...jsAssets].sort((left, right) => right.bytes - left.bytes)[0];
const cssBytes = cssAssets.reduce((sum, asset) => sum + asset.bytes, 0);

const failures = [];
if (initialJsBytes > INITIAL_JS_BUDGET)
  failures.push(`initial JS ${initialJsBytes} > ${INITIAL_JS_BUDGET}`);
if (!largestJs) failures.push("no JavaScript chunks emitted");
else if (largestJs.bytes > MAX_LAZY_JS_BUDGET)
  failures.push(`largest chunk ${largestJs.name} ${largestJs.bytes} > ${MAX_LAZY_JS_BUDGET}`);
if (cssBytes > CSS_BUDGET) failures.push(`CSS ${cssBytes} > ${CSS_BUDGET}`);

console.log("bundle budget:", {
  initialJsKiB: Math.round(initialJsBytes / KIB),
  largestChunk: largestJs
    ? `${largestJs.name} (${Math.round(largestJs.bytes / KIB)} KiB)`
    : "missing",
  cssKiB: Math.round(cssBytes / KIB),
});
if (failures.length) throw new Error(`bundle budget failed: ${failures.join("; ")}`);
