/**
 * Import fan-out ratchet: no editor module should be imported by more than
 * MAX_IMPORTERS other modules. High fan-out indicates a god-module that
 * should be split. The coordinator (CircuitStudioApp.tsx) is exempt.
 *
 * Policy: 0 high/critical violations. Exit 1 on regression.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

const editorDir = new URL("../src/editor/", import.meta.url).pathname;
const MAX_IMPORTERS = 30;
const EXEMPT = new Set([
  "CircuitStudioApp.tsx",
  "CircuitStudioView.tsx",
  "index.ts",
  "circuitStudioViewCtx.ts",
  "studioAppSession.ts",
  "i18n",
  "missions",
  "labCoachPolicy",
]);

function walk(dir) {
  const entries = readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(full));
    else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) files.push(full);
  }
  return files;
}

const allFiles = walk(editorDir);
const testFiles = allFiles.filter((f) => f.includes(".test."));
const sourceFiles = allFiles.filter((f) => !f.includes(".test."));

// Build import graph: who imports whom
const importers = new Map();
for (const file of sourceFiles) {
  const src = readFileSync(file, "utf8");
  for (const m of src.matchAll(/from\s+["'](\.[^"']+)["']/g)) {
    let target = m[1];
    if (target.endsWith(".js")) target = target.replace(/\.js$/, ".ts");
    const resolved = relative(editorDir, join(file, "..", target));
    const normalized = resolved.replace(/\\/g, "/");
    if (!importers.has(normalized)) importers.set(normalized, new Set());
    importers.get(normalized).add(relative(editorDir, file));
  }
}

const violations = [];
for (const [target, sources] of importers) {
  const base = target.split("/").pop() ?? target;
  if (EXEMPT.has(base)) continue;
  if (sources.size > MAX_IMPORTERS) {
    violations.push(`${base}: imported by ${sources.size} modules (ceiling ${MAX_IMPORTERS})`);
  }
}

if (violations.length > 0) {
  console.error("Import fan-out violations:");
  violations.forEach((v) => console.error(`  ${v}`));
  process.exit(1);
}

console.log(
  `import fan-out: ${sourceFiles.length} editor modules checked; max importers ${MAX_IMPORTERS}; no violations`,
);
