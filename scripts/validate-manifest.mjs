#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";
import addFormats from "ajv-formats";
import { parse as parseYaml } from "yaml";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const manifestPath = join(root, "docs/IMPLEMENTATION_MANIFEST.yaml");
const schemaPath = join(root, "docs/IMPLEMENTATION_MANIFEST.schema.json");

const manifest = parseYaml(readFileSync(manifestPath, "utf8"));
const schema = JSON.parse(readFileSync(schemaPath, "utf8"));

const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
const validate = ajv.compile(schema);

if (!validate(manifest)) {
  console.error("Manifest validation failed:");
  for (const err of validate.errors ?? []) {
    console.error(`  - ${err.instancePath || "/"} ${err.message}`);
  }
  process.exit(1);
}

const milestoneIds = new Set(manifest.milestones.map((m) => m.id));
const epicIds = new Set(manifest.epics.map((e) => e.id));
const reqIds = new Set(manifest.requirements.map((r) => r.id));
const errors = [];

for (const m of manifest.milestones) {
  for (const e of m.epics ?? []) {
    if (!epicIds.has(e)) errors.push(`Milestone ${m.id} references missing epic ${e}`);
  }
  for (const d of m.depends_on ?? []) {
    if (!milestoneIds.has(d)) errors.push(`Milestone ${m.id} depends on missing ${d}`);
  }
}

for (const e of manifest.epics) {
  if (!milestoneIds.has(e.milestone)) {
    errors.push(`Epic ${e.id} references missing milestone ${e.milestone}`);
  }
  for (const r of e.requirements ?? []) {
    if (!reqIds.has(r)) errors.push(`Epic ${e.id} references missing requirement ${r}`);
  }
  for (const d of e.depends_on ?? []) {
    if (!epicIds.has(d)) errors.push(`Epic ${e.id} depends on missing epic ${d}`);
  }
}

if (errors.length) {
  console.error("Manifest referential integrity failed:");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log("OK: IMPLEMENTATION_MANIFEST.yaml validates against schema");
console.log(
  `    milestones=${manifest.milestones.length} epics=${manifest.epics.length} requirements=${manifest.requirements.length}`,
);
