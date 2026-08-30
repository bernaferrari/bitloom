#!/usr/bin/env node
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = join(root, "test-vectors/logisim/real-corpus/manifest.json");
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const errors = [];

if (manifest.schemaVersion !== 1) errors.push("manifest schemaVersion must be 1");
if (manifest.source?.license !== "MIT") errors.push("source license must be MIT");
if (!/^[0-9a-f]{40}$/.test(manifest.source?.commit ?? "")) {
  errors.push("source commit must be a full git SHA");
}
if (!Array.isArray(manifest.files) || manifest.files.length < 5) {
  errors.push("manifest must contain at least five real project files");
}

const ids = new Set();
for (const entry of manifest.files ?? []) {
  if (ids.has(entry.id)) errors.push(`duplicate corpus id ${entry.id}`);
  ids.add(entry.id);
  if (!existsSync(join(root, entry.path))) errors.push(`${entry.id}: missing ${entry.path}`);
  if (!/^[0-9a-f]{64}$/.test(entry.sha256 ?? "")) {
    errors.push(`${entry.id}: sha256 must be a 64-character hex digest`);
    continue;
  }
  const bytes = readFileSync(join(root, entry.path));
  const actual = createHash("sha256").update(bytes).digest("hex");
  if (actual !== entry.sha256) errors.push(`${entry.id}: sha256 mismatch`);
  if (!Array.isArray(entry.blockingConstructs) || entry.blockingConstructs.length === 0) {
    errors.push(`${entry.id}: blockingConstructs must document the fail-closed reason`);
  }
}

const licensePath = join(root, manifest.source?.licenseFile ?? "");
if (!existsSync(licensePath) || !readFileSync(licensePath, "utf8").includes("MIT License")) {
  errors.push("included corpus license is missing or is not MIT");
}

if (errors.length > 0) {
  console.error("Logisim real corpus validation failed:");
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

console.log(`OK: real corpus manifest, license, and ${manifest.files.length} SHA-256 pins`);
