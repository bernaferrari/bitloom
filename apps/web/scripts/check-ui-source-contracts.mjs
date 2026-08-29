import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const sourceRoot = new URL("../src/", import.meta.url);
const uiPath = /\.(?:tsx|jsx|css|html)\b/i;
const violations = [];

function walk(directory) {
  for (const entry of readdirSync(directory)) {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) {
      walk(path);
      continue;
    }
    if (!/\.test\.[cm]?[jt]sx?$/.test(entry)) continue;
    const source = readFileSync(path, "utf8");
    if (/\breadFile(?:Sync)?\b/.test(source) && uiPath.test(source)) {
      violations.push(relative(sourceRoot.pathname, path));
    }
  }
}

walk(sourceRoot.pathname);
if (violations.length > 0) {
  console.error(
    "UI tests must render or exercise behavior instead of reading implementation files:",
  );
  for (const path of violations) console.error(`- ${path}`);
  process.exit(1);
}

console.log("UI source-contract ratchet: 0 violations");
