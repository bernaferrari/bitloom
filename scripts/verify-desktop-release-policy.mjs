#!/usr/bin/env node
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const manifestPath = join(root, ".local/desktop-release-manifest.json");
const strict = process.argv.includes("--strict");
const failures = [];
const warnings = [];

if (!existsSync(manifestPath)) {
  console.error("desktop release policy: manifest is missing; run pnpm desktop:manifest first");
  process.exit(2);
}

let manifest;
try {
  manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
} catch (error) {
  console.error(`desktop release policy: invalid JSON (${String(error)})`);
  process.exit(2);
}

if (manifest.format !== 1 || manifest.product !== "signal-foundry")
  failures.push("manifest identity/format is invalid");
if (!/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(String(manifest.version ?? "")))
  failures.push("manifest version is invalid");
if (typeof manifest.commit !== "string" || manifest.commit.length === 0)
  failures.push("manifest commit provenance is missing");
if (manifest.schemaGate !== "project-model-v1")
  failures.push("project schema gate is missing or changed");
if (!Array.isArray(manifest.files) || manifest.files.length === 0)
  failures.push("manifest has no hashed artifact files");

const signing = manifest.signing;
if (!signing || signing.requiredForPublicRelease !== true) {
  failures.push("manifest does not require signing for public release");
} else if (signing.status !== "configured") {
  warnings.push(`artifact signing status is ${String(signing.status ?? "missing")}`);
  if (strict) failures.push("strict public release requires configured code signing");
}
if (
  !manifest.provenance ||
  manifest.provenance.generatedBy !== "scripts/desktop-release-manifest.mjs"
) {
  failures.push("artifact provenance is incomplete");
}

if (failures.length) {
  console.error("desktop release policy: BLOCKED");
  for (const failure of failures) console.error(`  - ${failure}`);
  for (const warning of warnings) console.error(`  - warning: ${warning}`);
  process.exit(2);
}

console.log(
  `desktop release policy: ${strict ? "strict " : ""}pass (${manifest.files.length} hashed files)`,
);
for (const warning of warnings) console.log(`  warning: ${warning}`);
